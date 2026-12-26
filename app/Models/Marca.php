<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Marca extends Model
{
    use HasFactory;

    protected $table = 'marcas';

    protected $primaryKey = 'id_marca';

    protected $fillable = [
        'nombre',
        'pais_orig',
    ];

    public function modelos(): HasMany
    {
        return $this->hasMany(Modelo::class, 'id_marca', 'id_marca');
    }
}
