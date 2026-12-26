<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;

class Usuario extends Authenticatable
{
    use HasFactory, HasRoles, Notifiable;

    protected $table = 'usuarios';

    protected $primaryKey = 'id_usuario';

    protected string $guard_name = 'web';

    protected $fillable = [
        'codigo',
        'nombre',
        'apellido',
        'cedula',
        'email',
        'password',
        'must_change_password',
        'foto_perfil',
        'activo',
        'id_rol',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'must_change_password' => 'boolean',
            'activo' => 'boolean',
        ];
    }

    public function rol(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'id_rol', 'id_rol');
    }

    public function prestamosSolicitados(): HasMany
    {
        return $this->hasMany(Prestamo::class, 'id_usuario', 'id_usuario');
    }

    public function prestamosAprobados(): HasMany
    {
        return $this->hasMany(Prestamo::class, 'aprobado_por', 'id_usuario');
    }

    public function auditorias(): HasMany
    {
        return $this->hasMany(AuditoriaDevolucion::class, 'auditado_por', 'id_usuario');
    }

    public function movimientos(): HasMany
    {
        return $this->hasMany(BitacoraMovimiento::class, 'id_usuario', 'id_usuario');
    }

    public function respaldos(): HasMany
    {
        return $this->hasMany(RespaldoBd::class, 'generado_por', 'id_usuario');
    }
}
