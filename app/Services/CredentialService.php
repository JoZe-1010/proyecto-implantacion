<?php

namespace App\Services;

use App\Models\Equipo;
use App\Models\EquipoDetallado;
use App\Models\Usuario;
use Illuminate\Support\Str;

class CredentialService
{
    public static function generarPasswordTemporal(int $length = 12): string
    {
        $upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
        $lower = 'abcdefghjkmnpqrstuvwxyz';
        $digits = '23456789';
        $symbols = '!@#$%&*';

        $password = $upper[random_int(0, strlen($upper) - 1)]
            . $lower[random_int(0, strlen($lower) - 1)]
            . $digits[random_int(0, strlen($digits) - 1)]
            . $symbols[random_int(0, strlen($symbols) - 1)];

        $all = $upper . $lower . $digits . $symbols;
        for ($i = strlen($password); $i < $length; $i++) {
            $password .= $all[random_int(0, strlen($all) - 1)];
        }

        return str_shuffle($password);
    }

    public static function generarCodigoUsuario(): string
    {
        $prefix = config('spl.prefixes.usuario', 'USR-');
        $last = Usuario::where('codigo', 'like', $prefix . '%')
            ->orderByRaw('LENGTH(codigo) DESC, codigo DESC')
            ->value('codigo');

        $next = 1;
        if ($last) {
            $numeric = (int) Str::after($last, $prefix);
            $next = $numeric + 1;
        }

        return $prefix . str_pad((string) $next, 3, '0', STR_PAD_LEFT);
    }

    public static function generarCodigoEquipo(): string
    {
        $prefix = config('spl.prefixes.equipo', 'EQP-');
        $last = Equipo::where('codigo', 'like', $prefix . '%')
            ->orderByRaw('LENGTH(codigo) DESC, codigo DESC')
            ->value('codigo');

        $next = 1;
        if ($last) {
            $numeric = (int) Str::after($last, $prefix);
            $next = $numeric + 1;
        }

        return $prefix . str_pad((string) $next, 3, '0', STR_PAD_LEFT);
    }

    public static function generarCodigoUnidad(Equipo $equipo): string
    {
        $base = $equipo->codigo . '-';
        $last = EquipoDetallado::where('id_equipo', $equipo->id_equipo)
            ->where('codigo', 'like', $base . '%')
            ->orderByRaw('LENGTH(codigo) DESC, codigo DESC')
            ->value('codigo');

        $next = 1;
        if ($last) {
            $numeric = (int) Str::after($last, $base);
            $next = $numeric + 1;
        }

        return $base . str_pad((string) $next, 2, '0', STR_PAD_LEFT);
    }
}
