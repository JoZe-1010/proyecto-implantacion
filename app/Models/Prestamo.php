<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Prestamo extends Model
{
    use HasFactory;

    protected $table = 'prestamos';

    protected $primaryKey = 'id_prestamo';

    protected $fillable = [
        'fecha_solic',
        'fecha_inic',
        'fecha_estimada_dev',
        'estado',
        'motivo_rechazo',
        'id_usuario',
        'aprobado_por',
    ];

    protected function casts(): array
    {
        return [
            'fecha_solic' => 'datetime',
            'fecha_inic' => 'datetime',
            'fecha_estimada_dev' => 'datetime',
        ];
    }

    public function solicitante(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_usuario', 'id_usuario');
    }

    public function aprobador(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'aprobado_por', 'id_usuario');
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(DetallePrestamo::class, 'id_prestamo', 'id_prestamo');
    }
}
