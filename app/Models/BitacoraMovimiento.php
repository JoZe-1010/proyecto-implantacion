<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BitacoraMovimiento extends Model
{
    public $timestamps = false;

    protected $table = 'bitacora_movimientos';

    protected $primaryKey = 'id_bitacora';

    protected $fillable = [
        'id_usuario',
        'modulo',
        'accion',
        'entidad',
        'id_entidad',
        'descripcion_resumen',
        'ip_address',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
        ];
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_usuario', 'id_usuario');
    }
}
