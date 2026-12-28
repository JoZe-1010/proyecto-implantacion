<?php

namespace App\Http\Controllers;

use App\Models\BitacoraMovimiento;
use App\Services\BitacoraService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class PerfilController extends Controller
{
    public function index(Request $request): Response
    {
        $usuario = $request->user()->loadMissing('rol');

        $movimientos = BitacoraMovimiento::where('id_usuario', $usuario->id_usuario)
            ->orderByDesc('created_at')
            ->orderByDesc('id_bitacora')
            ->limit(25)
            ->get()
            ->map(fn (BitacoraMovimiento $m) => [
                'id_bitacora' => $m->id_bitacora,
                'modulo' => $m->modulo,
                'accion' => $m->accion,
                'entidad' => $m->entidad,
                'id_entidad' => $m->id_entidad,
                'descripcion_resumen' => $m->descripcion_resumen,
                'ip_address' => $m->ip_address,
                'created_at' => $m->created_at?->toIso8601String(),
            ]);

        return Inertia::render('Perfil/Index', [
            'movimientos' => $movimientos,
        ]);
    }

    public function updateFoto(Request $request): RedirectResponse
    {
        $request->validate([
            'foto_perfil' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'foto_perfil.required' => 'Selecciona una imagen desde tu equipo.',
            'foto_perfil.image' => 'El archivo debe ser una imagen válida.',
            'foto_perfil.mimes' => 'Formatos permitidos: JPG, JPEG, PNG o WEBP.',
            'foto_perfil.max' => 'La imagen no debe superar los 3 MB.',
        ]);

        $usuario = $request->user();
        $anterior = $usuario->foto_perfil;

        $nuevaRuta = $request->file('foto_perfil')->store('perfiles', 'public');
        $usuario->update(['foto_perfil' => $nuevaRuta]);

        if ($anterior && Storage::disk('public')->exists($anterior)) {
            Storage::disk('public')->delete($anterior);
        }

        BitacoraService::registrar(
            modulo: 'Perfil',
            accion: 'editar',
            entidad: 'usuarios',
            idEntidad: $usuario->id_usuario,
            descripcionResumen: "Foto de perfil actualizada por {$usuario->codigo}.",
        );

        return back()->with('success', 'Foto de perfil actualizada correctamente.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $usuario = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ], [
            'current_password.required' => 'Ingresa tu contraseña actual.',
            'current_password.current_password' => 'La contraseña actual no es correcta.',
            'password.required' => 'Ingresa tu nueva contraseña.',
            'password.confirmed' => 'La confirmación de la contraseña no coincide.',
            'password.min' => 'La nueva contraseña debe tener al menos 8 caracteres.',
            'password.letters' => 'La nueva contraseña debe contener al menos una letra.',
            'password.numbers' => 'La nueva contraseña debe contener al menos un número.',
        ]);

        if (Hash::check($validated['password'], $usuario->password)) {
            return back()->withErrors([
                'password' => 'La nueva contraseña debe ser diferente a la contraseña actual.',
            ]);
        }

        $usuario->update([
            'password' => $validated['password'],
            'must_change_password' => false,
        ]);

        BitacoraService::registrar(
            modulo: 'Perfil',
            accion: 'cambio_password',
            entidad: 'usuarios',
            idEntidad: $usuario->id_usuario,
            descripcionResumen: "Cambio de contraseña realizado por {$usuario->codigo} desde su perfil.",
        );

        return back()->with('success', 'Contraseña actualizada correctamente.');
    }
}
