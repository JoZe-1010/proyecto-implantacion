<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Equipo;
use App\Models\Modelo;
use App\Models\Role;
use App\Models\Usuario;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class InventarioFase3Test extends TestCase
{
    use DatabaseTransactions;

    protected function admin(): Usuario
    {
        return Usuario::where('cedula', '12345678')->firstOrFail();
    }

    protected function estudiante(): Usuario
    {
        $student = Usuario::where('cedula', '30333444')->firstOrFail();
        $student->must_change_password = false;
        $student->save();

        return $student;
    }

    public function test_admin_can_create_user_with_auto_codigo_and_temp_password(): void
    {
        $rolProfesor = Role::where('nombre', 'profesor')->firstOrFail();

        $response = $this->actingAs($this->admin())->post('/usuarios', [
            'nombre' => 'Mariana',
            'apellido' => 'Salazar',
            'cedula' => '29999888',
            'email' => 'mariana.salazar@spl.edu',
            'id_rol' => $rolProfesor->id_rol,
        ]);

        $response->assertRedirect('/usuarios');
        $response->assertSessionHas('temp_credential');
        $this->assertDatabaseHas('usuarios', [
            'cedula' => '29999888',
            'codigo' => 'USR-004',
            'must_change_password' => true,
        ]);
    }

    public function test_user_creation_rejects_invalid_cedula_and_numbers_in_name(): void
    {
        $rol = Role::where('nombre', 'estudiante')->firstOrFail();

        $response = $this->actingAs($this->admin())->post('/usuarios', [
            'nombre' => 'Pedro123',
            'apellido' => 'Gomez',
            'cedula' => 'V-99887766',
            'email' => 'pedro@spl.edu',
            'id_rol' => $rol->id_rol,
        ]);

        $response->assertSessionHasErrors(['nombre', 'cedula']);
    }

    public function test_student_cannot_access_usuarios_module(): void
    {
        $this->actingAs($this->estudiante())
            ->get('/usuarios')
            ->assertForbidden();
    }

    public function test_admin_can_create_categoria_marca_modelo(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/categorias', [
            'nombre' => 'Redes',
            'descripcion' => 'Switches y routers',
        ])->assertSessionHasNoErrors();

        $this->actingAs($admin)->post('/marcas', [
            'nombre' => 'Cisco',
            'pais_orig' => 'Estados Unidos',
        ])->assertSessionHasNoErrors();

        $marca = \App\Models\Marca::where('nombre', 'Cisco')->firstOrFail();

        $this->actingAs($admin)->post('/modelos', [
            'nombre' => 'Catalyst 2960',
            'especificac' => '24 puertos Gigabit',
            'id_marca' => $marca->id_marca,
        ])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('modelos', ['nombre' => 'Catalyst 2960']);
    }

    public function test_admin_can_create_equipo_with_photo_and_auto_coded_unidad(): void
    {
        Storage::fake('public');
        $admin = $this->admin();
        $categoria = Categoria::firstOrFail();
        $modelo = Modelo::firstOrFail();

        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=');

        $this->actingAs($admin)->post('/equipos', [
            'nombre' => 'Osciloscopio Digital',
            'descripcion' => '2 canales 100 MHz',
            'id_categ' => $categoria->id_categ,
            'foto_equipo' => UploadedFile::fake()->createWithContent('osc.png', $tinyPng),
        ])->assertSessionHasNoErrors();

        $equipo = Equipo::where('nombre', 'Osciloscopio Digital')->firstOrFail();
        $this->assertStringStartsWith('EQP-', $equipo->codigo);
        Storage::disk('public')->assertExists($equipo->foto_equipo);

        $this->actingAs($admin)->post('/equipos-detallados', [
            'id_equipo' => $equipo->id_equipo,
            'id_modelo' => $modelo->id_modelo,
            'num_serie' => 'OSC-TEST-2026-999',
            'est_disponib' => 'Disponible',
        ])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('equipos_detallados', [
            'codigo' => $equipo->codigo . '-01',
            'num_serie' => 'OSC-TEST-2026-999',
        ]);
    }
}
