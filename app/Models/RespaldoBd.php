<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RespaldoBd extends Model
{
    public $timestamps = false;

    protected $table = 'respaldos_bd';

    protected $primaryKey = 'id_respaldo';

    protected $fillable = [
        'nombre_archivo',
        'ruta_servidor',
        'tamano_bytes',
        'generado_por',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'tamano_bytes' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    public function generador(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'generado_por', 'id_usuario');
    }
}
