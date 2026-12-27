<?php

namespace App\Services;

use App\Models\BitacoraMovimiento;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

class BitacoraService
{
    public static function registrar(
        string $modulo,
        string $accion,
        string $entidad,
        ?int $idEntidad = null,
        string $descripcionResumen = '',
        ?int $idUsuario = null,
        ?string $ipAddress = null,
    ): BitacoraMovimiento {
        return BitacoraMovimiento::create([
            'id_usuario' => $idUsuario ?? Auth::id(),
            'modulo' => $modulo,
            'accion' => $accion,
            'entidad' => $entidad,
            'id_entidad' => $idEntidad,
            'descripcion_resumen' => $descripcionResumen,
            'ip_address' => $ipAddress ?? Request::ip(),
            'created_at' => now(),
        ]);
    }
}
