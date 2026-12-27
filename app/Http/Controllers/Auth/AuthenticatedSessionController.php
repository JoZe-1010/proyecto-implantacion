<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Usuario;
use App\Services\BitacoraService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function create(Request $request): Response
    {
        return Inertia::render('Auth/Login', [
            'reason' => $request->query('reason'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'cedula' => ['required', 'string', 'regex:/^\d{5,20}$/'],
            'password' => ['required', 'string'],
        ], [
            'cedula.required' => 'Ingresa tu número de cédula.',
            'cedula.regex' => 'La cédula debe contener solo dígitos numéricos (sin V-, E-, espacios ni puntos).',
            'password.required' => 'Ingresa tu contraseña.',
        ]);

        $usuario = Usuario::where('cedula', $credentials['cedula'])->first();

        if (! $usuario || ! Hash::check($credentials['password'], $usuario->password)) {
            throw ValidationException::withMessages([
                'cedula' => 'La cédula o la contraseña no coinciden con nuestros registros.',
            ]);
        }

        if (! $usuario->activo) {
            throw ValidationException::withMessages([
                'cedula' => 'Tu cuenta se encuentra desactivada. Comunícate con el administrador de almacén.',
            ]);
        }

        Auth::login($usuario, $request->boolean('remember'));
        $request->session()->regenerate();

        BitacoraService::registrar(
            modulo: 'Autenticación',
            accion: 'inicio_sesion',
            entidad: 'usuarios',
            idEntidad: $usuario->id_usuario,
            descripcionResumen: "Inicio de sesión de {$usuario->codigo} ({$usuario->nombre} {$usuario->apellido}).",
            idUsuario: $usuario->id_usuario,
            ipAddress: $request->ip(),
        );

        if ($usuario->must_change_password) {
            return redirect()->route('password.change-required');
        }

        return redirect()->intended(route('dashboard'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        $usuario = $request->user();
        $reason = $request->input('reason') === 'inactividad' ? 'inactividad' : 'manual';

        if ($usuario) {
            BitacoraService::registrar(
                modulo: 'Autenticación',
                accion: $reason === 'inactividad' ? 'cierre_inactividad' : 'cierre_sesion',
                entidad: 'usuarios',
                idEntidad: $usuario->id_usuario,
                descripcionResumen: $reason === 'inactividad'
                    ? "Cierre automático por 3 minutos de inactividad ({$usuario->codigo})."
                    : "Cierre de sesión de {$usuario->codigo}.",
                idUsuario: $usuario->id_usuario,
                ipAddress: $request->ip(),
            );
        }

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($reason === 'inactividad') {
            return redirect()->route('login', ['reason' => 'inactividad']);
        }

        return redirect()->route('login');
    }
}
