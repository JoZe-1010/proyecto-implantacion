<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditoriaDevolucion extends Model
{
    use HasFactory;

    protected $table = 'auditoria_devoluciones';

    protected $primaryKey = 'id_auditoria';

    protected $fillable = [
        'ubicacion',
        'fecha_dev',
        'est_recepcion',
        'observaciones',
        'id_detalle',
        'auditado_por',
    ];

    protected function casts(): array
    {
        return [
            'fecha_dev' => 'datetime',
        ];
    }

    public function detalle(): BelongsTo
    {
        return $this->belongsTo(DetallePrestamo::class, 'id_detalle', 'id_detalle');
    }

    public function auditor(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'auditado_por', 'id_usuario');
    }
}
