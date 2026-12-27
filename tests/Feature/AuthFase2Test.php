<?php

namespace Tests\Feature;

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
        $response = $this->post('/login', [
            'cedula' => '20111222',
            'password' => 'Profesor2026*',
        ]);

        $response->assertRedirect('/password/change-required');
        $this->assertAuthenticated();

        $this->get('/dashboard')->assertRedirect('/password/change-required');
    }

    public function test_dynamic_menu_filters_items_by_spatie_permissions(): void
    {
        $admin = Usuario::where('cedula', '12345678')->firstOrFail();
        $estudiante = Usuario::where('cedula', '30333444')->firstOrFail();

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
}
