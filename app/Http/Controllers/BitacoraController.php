<?php

namespace App\Http\Controllers;

use App\Models\BitacoraMovimiento;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BitacoraController extends Controller
{
    public function index(Request $request): Response
    {
        $idUsuario = $request->query('id_usuario', '');
        $modulo = trim((string) $request->query('modulo', ''));
        $accion = trim((string) $request->query('accion', ''));
        $desde = trim((string) $request->query('desde', ''));
        $hasta = trim((string) $request->query('hasta', ''));

        $movimientos = BitacoraMovimiento::with('usuario:id_usuario,codigo,nombre,apellido,cedula')
            ->when($idUsuario !== '', fn ($q) => $q->where('id_usuario', $idUsuario))
            ->when($modulo !== '', fn ($q) => $q->where('modulo', $modulo))
            ->when($accion !== '', fn ($q) => $q->where('accion', $accion))
            ->when($desde !== '', fn ($q) => $q->whereDate('created_at', '>=', $desde))
            ->when($hasta !== '', fn ($q) => $q->whereDate('created_at', '<=', $hasta))
            ->orderByDesc('created_at')
            ->orderByDesc('id_bitacora')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (BitacoraMovimiento $m) => [
                'id_bitacora' => $m->id_bitacora,
                'usuario' => $m->usuario
                    ? "{$m->usuario->nombre} {$m->usuario->apellido}"
                    : 'Sistema',
                'usuario_codigo' => $m->usuario?->codigo,
                'modulo' => $m->modulo,
                'accion' => $m->accion,
                'entidad' => $m->entidad,
                'id_entidad' => $m->id_entidad,
                'descripcion_resumen' => $m->descripcion_resumen,
                'ip_address' => $m->ip_address,
                'created_at' => $m->created_at?->toIso8601String(),
            ]);

        $usuarios = Usuario::orderBy('nombre')
            ->get(['id_usuario', 'codigo', 'nombre', 'apellido']);

        $modulos = BitacoraMovimiento::query()
            ->distinct()
            ->orderBy('modulo')
            ->pluck('modulo')
            ->values();

        $acciones = BitacoraMovimiento::query()
            ->distinct()
            ->orderBy('accion')
            ->pluck('accion')
            ->values();

        return Inertia::render('Bitacora/Index', [
            'movimientos' => $movimientos,
            'usuarios' => $usuarios,
            'modulos' => $modulos,
            'acciones' => $acciones,
            'filters' => [
                'id_usuario' => $idUsuario,
                'modulo' => $modulo,
                'accion' => $accion,
                'desde' => $desde,
                'hasta' => $hasta,
            ],
        ]);
    }
}
