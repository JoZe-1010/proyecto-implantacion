<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class DetallePrestamo extends Model
{
    use HasFactory;

    protected $table = 'detalle_prestamos';

    protected $primaryKey = 'id_detalle';

    protected $fillable = [
        'id_prestamo',
        'id_equipo',
        'id_equipo_det',
    ];

    public function prestamo(): BelongsTo
    {
        return $this->belongsTo(Prestamo::class, 'id_prestamo', 'id_prestamo');
    }

    public function equipo(): BelongsTo
    {
        return $this->belongsTo(Equipo::class, 'id_equipo', 'id_equipo');
    }

    public function unidad(): BelongsTo
    {
        return $this->belongsTo(EquipoDetallado::class, 'id_equipo_det', 'id_equipo_det');
    }

    public function auditoria(): HasOne
    {
        return $this->hasOne(AuditoriaDevolucion::class, 'id_detalle', 'id_detalle');
    }
}
