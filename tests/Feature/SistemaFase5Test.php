<?php

namespace Tests\Feature;

use App\Models\RespaldoBd;
use App\Models\Role;
use App\Models\Usuario;
use App\Services\MenuService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SistemaFase5Test extends TestCase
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
            'codigo' => 'USR-T50',
            'nombre' => 'Mateo',
            'apellido' => 'Prueba',
            'cedula' => '97333444',
            'email' => 'mateo.prueba@spl.edu',
            'password' => 'Estudiante2026*',
            'must_change_password' => false,
            'activo' => true,
            'id_rol' => $rolEstudiante->id_rol,
        ]);
        $student->syncRoles([$rolEstudiante]);

        return $student;
    }

    public function test_all_menu_items_are_available_after_fase_5(): void
    {
        $menu = MenuService::buildFor($this->admin());
        $this->assertNotEmpty($menu);
        foreach ($menu as $item) {
            $this->assertTrue($item['available'], "El ítem '{$item['key']}' debería estar disponible.");
        }
    }

    public function test_user_can_update_profile_photo_and_logs_bitacora(): void
    {
        Storage::fake('public');
        $student = $this->estudiante();
        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=');

        $this->actingAs($student)->put('/perfil/foto', [
            'foto_perfil' => UploadedFile::fake()->createWithContent('avatar.png', $tinyPng),
        ])->assertSessionHasNoErrors();

        $student->refresh();
        $this->assertNotNull($student->foto_perfil);
        Storage::disk('public')->assertExists($student->foto_perfil);
        $this->assertDatabaseHas('bitacora_movimientos', [
            'id_usuario' => $student->id_usuario,
            'modulo' => 'Perfil',
            'accion' => 'editar',
        ]);
    }

    public function test_student_cannot_access_global_bitacora_or_respaldos(): void
    {
        $student = $this->estudiante();

        $this->actingAs($student)->get('/bitacora')->assertForbidden();
        $this->actingAs($student)->get('/respaldos')->assertForbidden();
        $this->actingAs($student)->post('/respaldos')->assertForbidden();
    }

    public function test_admin_can_view_global_bitacora_and_generate_sql_backup(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->get('/bitacora')->assertOk();
        $this->actingAs($admin)->get('/respaldos')->assertOk();

        $response = $this->actingAs($admin)->post('/respaldos');
        $response->assertSessionHasNoErrors();
        $response->assertSessionHas('success');

        $respaldo = RespaldoBd::latest('id_respaldo')->firstOrFail();
        $fullPath = storage_path('app/backups/' . basename($respaldo->nombre_archivo));

        $this->assertFileExists($fullPath);
        $this->assertGreaterThan(0, File::size($fullPath));
        $this->assertDatabaseHas('bitacora_movimientos', [
            'modulo' => 'Respaldos',
            'accion' => 'generar_respaldo',
            'id_entidad' => $respaldo->id_respaldo,
        ]);

        // Cleanup generated test backup file so repo/server stays tidy.
        if (File::exists($fullPath)) {
            File::delete($fullPath);
        }
    }
}
