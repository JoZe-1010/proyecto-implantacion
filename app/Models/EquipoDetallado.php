<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EquipoDetallado extends Model
{
    use HasFactory;

    protected $table = 'equipos_detallados';

    protected $primaryKey = 'id_equipo_det';

    protected $fillable = [
        'codigo',
        'num_serie',
        'est_disponib',
        'foto_equipo',
        'id_equipo',
        'id_modelo',
    ];

    public function equipo(): BelongsTo
    {
        return $this->belongsTo(Equipo::class, 'id_equipo', 'id_equipo');
    }

    public function modelo(): BelongsTo
    {
        return $this->belongsTo(Modelo::class, 'id_modelo', 'id_modelo');
    }

    public function detallesPrestamo(): HasMany
    {
        return $this->hasMany(DetallePrestamo::class, 'id_equipo_det', 'id_equipo_det');
    }
}
