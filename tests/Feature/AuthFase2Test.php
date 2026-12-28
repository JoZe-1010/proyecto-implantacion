<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\Usuario;
use App\Services\CredentialService;
use App\Services\MenuService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class AuthFase2Test extends TestCase
{
    use DatabaseTransactions;

    public function test_login_page_loads(): void
    {
        $response = $this->get('/login');
        $response->assertOk();
    }

    public function test_login_rejects_non_numeric_cedula(): void
    {
        $response = $this->post('/login', [
            'cedula' => 'V-12345678',
            'password' => 'AdminSPL2026*',
        ]);

        $response->assertSessionHasErrors('cedula');
        $this->assertGuest();
    }

    public function test_admin_can_login_with_numeric_cedula_and_logs_bitacora(): void
    {
        $response = $this->post('/login', [
            'cedula' => '12345678',
            'password' => 'AdminSPL2026*',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticated();
        $this->assertDatabaseHas('bitacora_movimientos', [
            'modulo' => 'Autenticación',
            'accion' => 'inicio_sesion',
        ]);
    }

    public function test_first_login_user_is_redirected_to_force_password_change(): void
    {
        $rolProfesor = Role::where('nombre', 'profesor')->firstOrFail();
        $profesor = Usuario::create([
            'codigo' => 'USR-T01',
            'nombre' => 'Elena',
            'apellido' => 'Prueba',
            'cedula' => '99111222',
            'email' => 'elena.prueba@spl.edu',
            'password' => 'Profesor2026*',
            'must_change_password' => true,
            'activo' => true,
            'id_rol' => $rolProfesor->id_rol,
        ]);
        $profesor->syncRoles([$rolProfesor]);

        $response = $this->post('/login', [
            'cedula' => '99111222',
            'password' => 'Profesor2026*',
        ]);

        $response->assertRedirect('/password/change-required');
        $this->assertAuthenticated();

        $this->get('/dashboard')->assertRedirect('/password/change-required');
    }

    public function test_dynamic_menu_filters_items_by_spatie_permissions(): void
    {
        $admin = Usuario::where('cedula', '12345678')->firstOrFail();
        $rolEstudiante = Role::where('nombre', 'estudiante')->firstOrFail();
        $estudiante = Usuario::create([
            'codigo' => 'USR-T02',
            'nombre' => 'Luis',
            'apellido' => 'Prueba',
            'cedula' => '99333444',
            'email' => 'luis.prueba@spl.edu',
            'password' => 'Estudiante2026*',
            'must_change_password' => false,
            'activo' => true,
            'id_rol' => $rolEstudiante->id_rol,
        ]);
        $estudiante->syncRoles([$rolEstudiante]);

        $adminKeys = array_column(MenuService::buildFor($admin), 'key');
        $studentKeys = array_column(MenuService::buildFor($estudiante), 'key');

        $this->assertContains('usuarios', $adminKeys);
        $this->assertContains('respaldos', $adminKeys);
        $this->assertContains('bitacora', $adminKeys);

        $this->assertNotContains('usuarios', $studentKeys);
        $this->assertNotContains('respaldos', $studentKeys);
        $this->assertNotContains('bitacora', $studentKeys);
        $this->assertContains('mis-prestamos', $studentKeys);
    }

    public function test_credential_service_generates_expected_prefixes_and_password(): void
    {
        $this->assertStringStartsWith('USR-', CredentialService::generarCodigoUsuario());
        $this->assertStringStartsWith('EQP-', CredentialService::generarCodigoEquipo());
        $this->assertGreaterThanOrEqual(12, strlen(CredentialService::generarPasswordTemporal()));
    }

    public function test_root_redirects_guest_to_login_and_authenticated_to_dashboard(): void
    {
        $this->get('/')->assertRedirect('/login');

        $admin = Usuario::where('cedula', '12345678')->firstOrFail();
        $this->actingAs($admin)->get('/')->assertRedirect('/dashboard');
    }

    public function test_protected_routes_send_anti_cache_headers_and_logout_blocks_dashboard(): void
    {
        $admin = Usuario::where('cedula', '12345678')->firstOrFail();

        $response = $this->actingAs($admin)->get('/dashboard');
        $response->assertOk();

        $cacheControl = (string) $response->headers->get('Cache-Control');
        $this->assertStringContainsString('no-store', $cacheControl);
        $this->assertStringContainsString('no-cache', $cacheControl);
        $this->assertStringContainsString('must-revalidate', $cacheControl);
        $this->assertStringContainsString('max-age=0', $cacheControl);
        $this->assertSame('no-cache', $response->headers->get('Pragma'));
        $this->assertSame('Sat, 01 Jan 1990 00:00:00 GMT', $response->headers->get('Expires'));

        $this->post('/logout')->assertRedirect('/login');
        $this->assertGuest();
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_force_password_change_returns_spanish_validation_errors_and_succeeds(): void
    {
        $rolProfesor = Role::where('nombre', 'profesor')->firstOrFail();
        $profesor = Usuario::create([
            'codigo' => 'USR-T03',
            'nombre' => 'Carlos',
            'apellido' => 'Prueba',
            'cedula' => '99555666',
            'email' => 'carlos.prueba@spl.edu',
            'password' => 'Profesor2026*',
            'must_change_password' => true,
            'activo' => true,
            'id_rol' => $rolProfesor->id_rol,
        ]);
        $profesor->syncRoles([$rolProfesor]);

        $fail = $this->actingAs($profesor)->put('/password/change-required', [
            'current_password' => 'Profesor2026*',
            'password' => '12345678',
            'password_confirmation' => '12345678',
        ]);
        $fail->assertSessionHasErrors('password');
        $errorMsg = session('errors')->first('password');
        $this->assertStringNotContainsString('validation.', $errorMsg);
        $this->assertStringContainsString('letra', $errorMsg);

        $ok = $this->actingAs($profesor)->put('/password/change-required', [
            'current_password' => 'Profesor2026*',
            'password' => 'NuevaClave2026',
            'password_confirmation' => 'NuevaClave2026',
        ]);
        $ok->assertRedirect('/dashboard');
        $this->assertFalse($profesor->fresh()->must_change_password);
    }
}
