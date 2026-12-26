<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Modelo extends Model
{
    use HasFactory;

    protected $table = 'modelos';

    protected $primaryKey = 'id_modelo';

    protected $fillable = [
        'nombre',
        'especificac',
        'id_marca',
    ];

    public function marca(): BelongsTo
    {
        return $this->belongsTo(Marca::class, 'id_marca', 'id_marca');
    }

    public function equiposDetallados(): HasMany
    {
        return $this->hasMany(EquipoDetallado::class, 'id_modelo', 'id_modelo');
    }
}
