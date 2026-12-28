<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permisos = [
            // General
            'dashboard.ver',
            'perfil.gestionar',

            // Usuarios y permisos
            'usuarios.ver',
            'usuarios.crear',
            'usuarios.editar',
            'usuarios.eliminar',
            'usuarios.permisos',

            // Catálogos
            'categorias.ver',
            'categorias.crear',
            'categorias.editar',
            'categorias.eliminar',

            'marcas.ver',
            'marcas.crear',
            'marcas.editar',
            'marcas.eliminar',

            'modelos.ver',
            'modelos.crear',
            'modelos.editar',
            'modelos.eliminar',

            // Equipos e inventario físico
            'equipos.ver',
            'equipos.crear',
            'equipos.editar',
            'equipos.eliminar',

            // Préstamos (Proceso A) y auditorías (Proceso B)
            'prestamos.solicitar',
            'prestamos.ver_propios',
            'prestamos.ver_todos',
            'prestamos.aprobar',
            'prestamos.rechazar',
            'prestamos.entregar',
            'auditorias.registrar',

            // Mantenimiento
            'mantenimiento.ver',
            'mantenimiento.resolver',

            // Bitácora
            'bitacora.ver_global',

            // Respaldos SQL
            'respaldos.ver',
            'respaldos.generar',
            'respaldos.descargar',
        ];

        foreach ($permisos as $permiso) {
            Permission::firstOrCreate([
                'name' => $permiso,
                'guard_name' => 'web',
            ]);
        }

        $rolesConfig = [
            [
                'nombre' => 'administrador_almacen',
                'descripcion' => 'Personal administrativo de almacén con control total del sistema SPL.',
                'permisos' => $permisos,
            ],
            [
                'nombre' => 'profesor',
                'descripcion' => 'Docente habilitado para consultar catálogo y solicitar préstamos.',
                'permisos' => [
                    'dashboard.ver',
                    'perfil.gestionar',
                    'equipos.ver',
                    'prestamos.solicitar',
                    'prestamos.ver_propios',
                ],
            ],
            [
                'nombre' => 'estudiante',
                'descripcion' => 'Estudiante habilitado para consultar catálogo y solicitar préstamos.',
                'permisos' => [
                    'dashboard.ver',
                    'perfil.gestionar',
                    'equipos.ver',
                    'prestamos.solicitar',
                    'prestamos.ver_propios',
                ],
            ],
        ];

        foreach ($rolesConfig as $config) {
            $role = Role::updateOrCreate(
                ['nombre' => $config['nombre']],
                [
                    'name' => $config['nombre'],
                    'guard_name' => 'web',
                    'descripcion' => $config['descripcion'],
                ]
            );

            $role->syncPermissions($config['permisos']);
        }
    }
}
