<?php

return [
    'app_name' => env('APP_NAME', 'SPL'),

    /*
    |--------------------------------------------------------------------------
    | Prefijos de códigos autogenerados
    |--------------------------------------------------------------------------
    */
    'prefixes' => [
        'usuario' => 'USR-',
        'equipo' => 'EQP-',
    ],

    /*
    |--------------------------------------------------------------------------
    | Control de inactividad en frontend (segundos)
    | El respaldo de sesión del servidor usa SESSION_LIFETIME (mayor a 3 min)
    | para permitir que el aviso previo del frontend se muestre correctamente.
    |--------------------------------------------------------------------------
    */
    'inactivity' => [
        'timeout_seconds' => 180,
        'warning_seconds' => 30,
    ],

    /*
    |--------------------------------------------------------------------------
    | Respaldos SQL (mysqldump configurable por entorno: XAMPP/Laragon/Linux)
    |--------------------------------------------------------------------------
    */
    'backups' => [
        'directory' => storage_path('app/backups'),
        'mysqldump_path' => env('MYSQLDUMP_PATH', 'mysqldump'),
    ],
];
