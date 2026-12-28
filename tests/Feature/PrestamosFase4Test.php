<?php

namespace Tests\Feature;

use App\Models\DetallePrestamo;
use App\Models\EquipoDetallado;
use App\Models\Prestamo;
use App\Models\Role;
use App\Models\Usuario;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class PrestamosFase4Test extends TestCase
{
    use DatabaseTransactions;

    protected function admin(): Usuario
    {
        return Usuario::where('cedula', '12345678')->firstOrFail();
    }

    protected function estudiante(): Usuario
    {
        $rolEstudiante = Role::where('nombre', 'estudiante')->firstOrFail();
        $student = Usuario::create([
            'codigo' => 'USR-T40',
            'nombre' => 'Lucia',
            'apellido' => 'Prueba',
            'cedula' => '96333444',
            'email' => 'lucia.prueba@spl.edu',
            'password' => 'Estudiante2026*',
            'must_change_password' => false,
            'activo' => true,
            'id_rol' => $rolEstudiante->id_rol,
        ]);
        $student->syncRoles([$rolEstudiante]);

        return $student;
    }

    public function test_student_can_request_multiple_available_units(): void
    {
        $student = $this->estudiante();
        $unidades = EquipoDetallado::where('est_disponib', 'Disponible')->take(2)->get();

        $response = $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(2)->toDateTimeString(),
            'unidades' => $unidades->pluck('id_equipo_det')->all(),
        ]);

        $prestamo = Prestamo::where('id_usuario', $student->id_usuario)->latest('id_prestamo')->firstOrFail();
        $response->assertRedirect("/prestamos/{$prestamo->id_prestamo}");
        $this->assertSame('Pendiente', $prestamo->estado);
        $this->assertSame(2, $prestamo->detalles()->count());
        $this->assertDatabaseHas('bitacora_movimientos', [
            'modulo' => 'Préstamos',
            'accion' => 'solicitar',
            'id_entidad' => $prestamo->id_prestamo,
        ]);
    }

    public function test_request_rejects_past_return_date(): void
    {
        $unidad = EquipoDetallado::where('est_disponib', 'Disponible')->firstOrFail();

        $this->actingAs($this->estudiante())->post('/prestamos', [
            'fecha_estimada_dev' => now()->subHour()->toDateTimeString(),
            'unidades' => [$unidad->id_equipo_det],
        ])->assertSessionHasErrors('fecha_estimada_dev');
    }

    public function test_request_rejects_overlapping_dates_for_same_unit(): void
    {
        $student = $this->estudiante();
        $unidad = EquipoDetallado::where('est_disponib', 'Disponible')->firstOrFail();

        $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(3)->toDateTimeString(),
            'unidades' => [$unidad->id_equipo_det],
        ])->assertSessionHasNoErrors();

        $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(2)->toDateTimeString(),
            'unidades' => [$unidad->id_equipo_det],
        ])->assertSessionHasErrors('unidades');
    }

    public function test_reject_requires_motivo_and_keeps_units_available(): void
    {
        $student = $this->estudiante();
        $admin = $this->admin();
        $unidad = EquipoDetallado::where('est_disponib', 'Disponible')->firstOrFail();

        $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(2)->toDateTimeString(),
            'unidades' => [$unidad->id_equipo_det],
        ]);
        $prestamo = Prestamo::latest('id_prestamo')->firstOrFail();

        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/rechazar", [
            'motivo_rechazo' => '',
        ])->assertSessionHasErrors('motivo_rechazo');

        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/rechazar", [
            'motivo_rechazo' => 'Laboratorio en mantenimiento programado.',
        ])->assertSessionHasNoErrors();

        $this->assertSame('Rechazado', $prestamo->fresh()->estado);
        $this->assertSame('Disponible', $unidad->fresh()->est_disponib);
    }

    public function test_student_cannot_approve_or_deliver_loans(): void
    {
        $student = $this->estudiante();
        $unidad = EquipoDetallado::where('est_disponib', 'Disponible')->firstOrFail();

        $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(2)->toDateTimeString(),
            'unidades' => [$unidad->id_equipo_det],
        ]);
        $prestamo = Prestamo::latest('id_prestamo')->firstOrFail();

        $this->actingAs($student)->post("/prestamos/{$prestamo->id_prestamo}/aprobar")->assertForbidden();
        $this->actingAs($student)->post("/prestamos/{$prestamo->id_prestamo}/entregar")->assertForbidden();
    }

    public function test_full_flow_approve_deliver_and_audit_all_optimo_finalizes_loan(): void
    {
        $student = $this->estudiante();
        $admin = $this->admin();
        $unidades = EquipoDetallado::where('est_disponib', 'Disponible')->take(2)->get();

        $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(2)->toDateTimeString(),
            'unidades' => $unidades->pluck('id_equipo_det')->all(),
        ]);
        $prestamo = Prestamo::latest('id_prestamo')->firstOrFail();

        // Aprobar -> Reservado
        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/aprobar")
            ->assertSessionHasNoErrors();
        $this->assertSame('Aprobado', $prestamo->fresh()->estado);
        foreach ($unidades as $u) {
            $this->assertSame('Reservado', $u->fresh()->est_disponib);
        }

        // Entregar -> En curso / En uso
        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/entregar")
            ->assertSessionHasNoErrors();
        $prestamo->refresh();
        $this->assertSame('En curso', $prestamo->estado);
        $this->assertNotNull($prestamo->fecha_inic);
        foreach ($unidades as $u) {
            $this->assertSame('En uso', $u->fresh()->est_disponib);
        }

        // Auditar unidad 1 -> Óptimo (préstamo sigue En curso)
        $detalles = DetallePrestamo::where('id_prestamo', $prestamo->id_prestamo)->get();
        $this->actingAs($admin)->post("/detalle-prestamos/{$detalles[0]->id_detalle}/auditar", [
            'ubicacion' => 'Estante A-1',
            'est_recepcion' => 'Óptimo',
            'observaciones' => 'Sin novedades.',
        ])->assertSessionHasNoErrors();
        $this->assertSame('En curso', $prestamo->fresh()->estado);
        $this->assertSame('Disponible', $detalles[0]->unidad->fresh()->est_disponib);

        // Auditar unidad 2 -> Óptimo (todas auditadas -> Finalizado)
        $this->actingAs($admin)->post("/detalle-prestamos/{$detalles[1]->id_detalle}/auditar", [
            'ubicacion' => 'Estante A-2',
            'est_recepcion' => 'Óptimo',
        ])->assertSessionHasNoErrors();
        $this->assertSame('Finalizado', $prestamo->fresh()->estado);
        $this->assertSame('Disponible', $detalles[1]->unidad->fresh()->est_disponib);
    }

    public function test_audit_with_damage_sets_unit_maintenance_and_loan_en_revision(): void
    {
        $student = $this->estudiante();
        $admin = $this->admin();
        $unidades = EquipoDetallado::where('est_disponib', 'Disponible')->take(2)->get();

        $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(2)->toDateTimeString(),
            'unidades' => $unidades->pluck('id_equipo_det')->all(),
        ]);
        $prestamo = Prestamo::latest('id_prestamo')->firstOrFail();

        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/aprobar");
        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/entregar");

        $detalles = DetallePrestamo::where('id_prestamo', $prestamo->id_prestamo)->get();

        $this->actingAs($admin)->post("/detalle-prestamos/{$detalles[0]->id_detalle}/auditar", [
            'ubicacion' => 'Mesa de revisión técnica',
            'est_recepcion' => 'Con daños leves',
            'observaciones' => 'Tecla floja en teclado.',
        ])->assertSessionHasNoErrors();

        $this->assertSame('En mantenimiento', $detalles[0]->unidad->fresh()->est_disponib);
        $this->assertSame('En revisión', $prestamo->fresh()->estado);

        $this->actingAs($admin)->post("/detalle-prestamos/{$detalles[1]->id_detalle}/auditar", [
            'ubicacion' => 'Estante A-2',
            'est_recepcion' => 'Óptimo',
        ])->assertSessionHasNoErrors();

        $this->assertSame('Disponible', $detalles[1]->unidad->fresh()->est_disponib);
        $this->assertSame('En revisión', $prestamo->fresh()->estado);
    }
}
