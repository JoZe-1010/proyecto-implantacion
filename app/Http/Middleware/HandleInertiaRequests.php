<?php

namespace App\Http\Middleware;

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
        return [
            ...parent::share($request),
            'appName' => config('app.name', 'SPL'),
            'auth' => [
                'user' => $request->user() ? [
                    'id_usuario' => $request->user()->id_usuario,
                    'codigo' => $request->user()->codigo,
                    'nombre' => $request->user()->nombre,
                    'apellido' => $request->user()->apellido,
                    'cedula' => $request->user()->cedula,
                    'email' => $request->user()->email,
                    'foto_perfil' => $request->user()->foto_perfil,
                    'rol' => $request->user()->rol?->nombre,
                    'permisos' => $request->user()->getAllPermissions()->pluck('name')->values(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
