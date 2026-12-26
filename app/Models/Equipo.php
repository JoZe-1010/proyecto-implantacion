<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Equipo extends Model
{
    use HasFactory;

    protected $table = 'equipos';

    protected $primaryKey = 'id_equipo';

    protected $fillable = [
        'codigo',
        'nombre',
        'descripcion',
        'foto_equipo',
        'id_categ',
    ];

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'id_categ', 'id_categ');
    }

    public function unidades(): HasMany
    {
        return $this->hasMany(EquipoDetallado::class, 'id_equipo', 'id_equipo');
    }

    public function detallesPrestamo(): HasMany
    {
        return $this->hasMany(DetallePrestamo::class, 'id_equipo', 'id_equipo');
    }
}
