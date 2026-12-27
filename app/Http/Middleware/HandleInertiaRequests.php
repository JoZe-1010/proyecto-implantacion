<?php

namespace App\Http\Middleware;

use App\Services\MenuService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user()?->loadMissing('rol');

        return [
            ...parent::share($request),
            'appName' => config('app.name', 'SPL'),
            'auth' => [
                'user' => $user ? [
                    'id_usuario' => $user->id_usuario,
                    'codigo' => $user->codigo,
                    'nombre' => $user->nombre,
                    'apellido' => $user->apellido,
                    'cedula' => $user->cedula,
                    'email' => $user->email,
                    'foto_perfil' => $user->foto_perfil,
                    'must_change_password' => $user->must_change_password,
                    'rol' => $user->rol?->nombre,
                    'permisos' => $user->getAllPermissions()->pluck('name')->values(),
                ] : null,
                'menu' => fn () => MenuService::buildFor($user),
            ],
            'inactivity' => [
                'timeoutSeconds' => (int) config('spl.inactivity.timeout_seconds', 180),
                'warningSeconds' => (int) config('spl.inactivity.warning_seconds', 30),
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
