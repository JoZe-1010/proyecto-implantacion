<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\BitacoraService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class ForcePasswordChangeController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        if (! $request->user()->must_change_password) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('Auth/ForcePasswordChange');
    }

    public function update(Request $request): RedirectResponse
    {
        $usuario = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ], [
            'current_password.required' => 'Ingresa tu contraseña temporal actual.',
            'current_password.current_password' => 'La contraseña temporal actual no es correcta.',
            'password.required' => 'Ingresa tu nueva contraseña.',
            'password.confirmed' => 'La confirmación de la contraseña no coincide.',
            'password.min' => 'La nueva contraseña debe tener al menos 8 caracteres.',
            'password.letters' => 'La nueva contraseña debe contener al menos una letra.',
            'password.numbers' => 'La nueva contraseña debe contener al menos un número.',
        ]);

        if (Hash::check($validated['password'], $usuario->password)) {
            return back()->withErrors([
                'password' => 'La nueva contraseña debe ser diferente a la contraseña temporal.',
            ]);
        }

        $usuario->update([
            'password' => $validated['password'],
            'must_change_password' => false,
        ]);

        BitacoraService::registrar(
            modulo: 'Autenticación',
            accion: 'cambio_password',
            entidad: 'usuarios',
            idEntidad: $usuario->id_usuario,
            descripcionResumen: "Cambio obligatorio de contraseña en primer ingreso ({$usuario->codigo}).",
            idUsuario: $usuario->id_usuario,
            ipAddress: $request->ip(),
        );

        return redirect()->route('dashboard')
            ->with('success', 'Tu contraseña fue actualizada correctamente. Bienvenido a SPL.');
    }
}
