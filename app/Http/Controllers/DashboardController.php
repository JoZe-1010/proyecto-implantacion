<?php

namespace App\Http\Controllers;

use App\Models\Equipo;
use App\Models\EquipoDetallado;
use App\Models\Prestamo;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $usuario = $request->user();

        $stats = [
            'equipos' => Equipo::count(),
            'unidades_disponibles' => EquipoDetallado::where('est_disponib', 'Disponible')->count(),
            'unidades_total' => EquipoDetallado::count(),
            'prestamos_activos' => $usuario->can('prestamos.ver_todos')
                ? Prestamo::whereIn('estado', ['Pendiente', 'Aprobado', 'En curso', 'En revisión'])->count()
                : Prestamo::where('id_usuario', $usuario->id_usuario)
                    ->whereIn('estado', ['Pendiente', 'Aprobado', 'En curso', 'En revisión'])
                    ->count(),
            'usuarios_activos' => $usuario->can('usuarios.ver')
                ? Usuario::where('activo', true)->count()
                : null,
        ];

        return Inertia::render('Dashboard', [
            'stats' => $stats,
        ]);
    }
}
