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
        $rolEstudiante = Role::where('nombre', 'estudiante')->firstOrFail();
        $student = Usuario::create([
            'codigo' => 'USR-T30',
            'nombre' => 'Sofia',
            'apellido' => 'Prueba',
            'cedula' => '98333444',
            'email' => 'sofia.prueba@spl.edu',
            'password' => 'Estudiante2026*',
            'must_change_password' => false,
            'activo' => true,
            'id_rol' => $rolEstudiante->id_rol,
        ]);
        $student->syncRoles([$rolEstudiante]);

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
        $created = Usuario::where('cedula', '29999888')->firstOrFail();
        $this->assertStringStartsWith('USR-', $created->codigo);
        $this->assertTrue($created->must_change_password);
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

    public function test_admin_can_quick_create_marca_and_modelo_via_json_and_equipo_with_initial_stock(): void
    {
        $admin = $this->admin();
        $categoria = Categoria::firstOrFail();

        $marcaResp = $this->actingAs($admin)->postJson('/marcas', [
            'nombre' => 'MarcaRapidaTest',
            'pais_orig' => 'Alemania',
        ]);
        $marcaResp->assertCreated()->assertJsonPath('marca.nombre', 'MarcaRapidaTest');
        $marcaId = $marcaResp->json('marca.id_marca');

        $modeloResp = $this->actingAs($admin)->postJson('/modelos', [
            'nombre' => 'ModeloRapidoTest',
            'especificac' => 'Prueba rápida',
            'id_marca' => $marcaId,
        ]);
        $modeloResp->assertCreated()->assertJsonPath('modelo.nombre', 'ModeloRapidoTest');
        $modeloId = $modeloResp->json('modelo.id_modelo');

        $this->actingAs($admin)->post('/equipos', [
            'nombre' => 'Switch de Prueba Stock',
            'descripcion' => 'Con 3 unidades iniciales',
            'id_categ' => $categoria->id_categ,
            'id_modelo' => $modeloId,
            'stock_inicial' => 3,
        ])->assertSessionHasNoErrors();

        $equipo = Equipo::where('nombre', 'Switch de Prueba Stock')->firstOrFail();
        $this->assertSame(3, $equipo->unidades()->count());
        $this->assertDatabaseHas('equipos_detallados', [
            'id_equipo' => $equipo->id_equipo,
            'codigo' => $equipo->codigo . '-01',
            'est_disponib' => 'Disponible',
        ]);
        $this->assertDatabaseHas('equipos_detallados', [
            'id_equipo' => $equipo->id_equipo,
            'codigo' => $equipo->codigo . '-03',
            'est_disponib' => 'Disponible',
        ]);
    }
}
