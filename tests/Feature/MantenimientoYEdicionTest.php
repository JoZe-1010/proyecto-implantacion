<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\DetallePrestamo;
use App\Models\Equipo;
use App\Models\EquipoDetallado;
use App\Models\Marca;
use App\Models\Modelo;
use App\Models\Prestamo;
use App\Models\Role;
use App\Models\Usuario;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class MantenimientoYEdicionTest extends TestCase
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
            'codigo' => 'USR-T60',
            'nombre' => 'Daniel',
            'apellido' => 'Prueba',
            'cedula' => '95333444',
            'email' => 'daniel.prueba@spl.edu',
            'password' => 'Estudiante2026*',
            'must_change_password' => false,
            'activo' => true,
            'id_rol' => $rolEstudiante->id_rol,
        ]);
        $student->syncRoles([$rolEstudiante]);

        return $student;
    }

    public function test_student_cannot_access_mantenimiento_module(): void
    {
        $this->actingAs($this->estudiante())
            ->get('/mantenimiento')
            ->assertForbidden();
    }

    public function test_resolving_mantenimiento_closes_en_revision_loan_automatically(): void
    {
        $admin = $this->admin();
        $student = $this->estudiante();
        $unidad = EquipoDetallado::where('est_disponib', 'Disponible')->firstOrFail();

        $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(2)->toDateTimeString(),
            'unidades' => [$unidad->id_equipo_det],
        ])->assertSessionHasNoErrors();

        $prestamo = Prestamo::latest('id_prestamo')->firstOrFail();
        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/aprobar")->assertSessionHasNoErrors();
        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/entregar")->assertSessionHasNoErrors();

        $detalle = DetallePrestamo::where('id_prestamo', $prestamo->id_prestamo)->firstOrFail();
        $this->actingAs($admin)->post("/detalle-prestamos/{$detalle->id_detalle}/auditar", [
            'ubicacion' => 'Taller técnico',
            'est_recepcion' => 'Dañado',
            'observaciones' => 'No enciende fuente de poder.',
        ])->assertSessionHasNoErrors();

        $this->assertSame('En mantenimiento', $unidad->fresh()->est_disponib);
        $this->assertSame('En revisión', $prestamo->fresh()->estado);

        $this->actingAs($admin)->get('/mantenimiento')->assertOk();

        $this->actingAs($admin)->post("/mantenimiento/{$unidad->id_equipo_det}/resolver", [
            'resultado' => 'Disponible',
            'observaciones' => 'Fuente reemplazada y probada correctamente.',
        ])->assertSessionHasNoErrors();

        $this->assertSame('Disponible', $unidad->fresh()->est_disponib);
        $this->assertSame('Finalizado', $prestamo->fresh()->estado);
        $this->assertDatabaseHas('bitacora_movimientos', [
            'modulo' => 'Mantenimiento',
            'accion' => 'mantenimiento_reparada',
            'id_entidad' => $unidad->id_equipo_det,
        ]);
        $this->assertDatabaseHas('bitacora_movimientos', [
            'modulo' => 'Préstamos',
            'accion' => 'finalizar_automatico',
            'id_entidad' => $prestamo->id_prestamo,
        ]);
    }

    public function test_resolving_mantenimiento_as_de_baja_closes_en_revision_loan(): void
    {
        $admin = $this->admin();
        $student = $this->estudiante();
        $unidad = EquipoDetallado::where('est_disponib', 'Disponible')->firstOrFail();

        $this->actingAs($student)->post('/prestamos', [
            'fecha_estimada_dev' => now()->addDays(2)->toDateTimeString(),
            'unidades' => [$unidad->id_equipo_det],
        ]);
        $prestamo = Prestamo::latest('id_prestamo')->firstOrFail();
        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/aprobar");
        $this->actingAs($admin)->post("/prestamos/{$prestamo->id_prestamo}/entregar");
        $detalle = DetallePrestamo::where('id_prestamo', $prestamo->id_prestamo)->firstOrFail();

        $this->actingAs($admin)->post("/detalle-prestamos/{$detalle->id_detalle}/auditar", [
            'ubicacion' => 'Taller técnico',
            'est_recepcion' => 'Dañado',
        ]);

        $this->actingAs($admin)->post("/mantenimiento/{$unidad->id_equipo_det}/resolver", [
            'resultado' => 'De baja',
            'observaciones' => 'Daño irreparable en placa principal.',
        ])->assertSessionHasNoErrors();

        $this->assertSame('De baja', $unidad->fresh()->est_disponib);
        $this->assertSame('Finalizado', $prestamo->fresh()->estado);
    }

    public function test_edit_equipo_updates_modelo_and_adds_stock_without_duplicate_codes(): void
    {
        $admin = $this->admin();
        $categoria = Categoria::firstOrFail();
        $marca = Marca::create(['nombre' => 'MarcaEditTest', 'pais_orig' => 'Japón']);
        $modeloA = Modelo::create(['nombre' => 'ModA', 'id_marca' => $marca->id_marca]);
        $modeloB = Modelo::create(['nombre' => 'ModB', 'id_marca' => $marca->id_marca]);

        $this->actingAs($admin)->post('/equipos', [
            'nombre' => 'Equipo Editable Test',
            'descripcion' => 'Inicial',
            'id_categ' => $categoria->id_categ,
            'id_modelo' => $modeloA->id_modelo,
            'stock_inicial' => 1,
        ])->assertSessionHasNoErrors();

        $equipo = Equipo::where('nombre', 'Equipo Editable Test')->firstOrFail();
        $this->assertSame(1, $equipo->unidades()->count());

        $this->actingAs($admin)->put("/equipos/{$equipo->id_equipo}", [
            'nombre' => 'Equipo Editado Final',
            'descripcion' => 'Actualizado',
            'id_categ' => $categoria->id_categ,
            'id_modelo' => $modeloB->id_modelo,
            'actualizar_modelo_unidades' => true,
            'stock_adicional' => 2,
        ])->assertSessionHasNoErrors();

        $equipo->refresh();
        $this->assertSame('Equipo Editado Final', $equipo->nombre);
        $this->assertSame(3, $equipo->unidades()->count());
        $this->assertSame(3, $equipo->unidades()->where('id_modelo', $modeloB->id_modelo)->count());
        $codigos = $equipo->unidades()->pluck('codigo')->all();
        $this->assertSame(count($codigos), count(array_unique($codigos)));
    }
}
