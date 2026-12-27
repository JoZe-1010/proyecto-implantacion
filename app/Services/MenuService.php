<?php

namespace App\Services;

use App\Models\Usuario;

class MenuService
{
    /**
     * Construye el menú lateral dinámicamente según los permisos efectivos de Spatie.
     */
    public static function buildFor(?Usuario $user): array
    {
        if (! $user) {
            return [];
        }

        $items = [
            [
                'key' => 'dashboard',
                'group' => 'Principal',
                'label' => 'Panel principal',
                'href' => '/dashboard',
                'icon' => 'LayoutDashboard',
                'permission' => 'dashboard.ver',
                'available' => true,
            ],
            [
                'key' => 'perfil',
                'group' => 'Principal',
                'label' => 'Mi perfil',
                'href' => '/perfil',
                'icon' => 'UserCircle',
                'permission' => 'perfil.gestionar',
                'available' => false,
                'phase' => 'Fase 5',
            ],
            [
                'key' => 'usuarios',
                'group' => 'Administración',
                'label' => 'Usuarios',
                'href' => '/usuarios',
                'icon' => 'Users',
                'permission' => 'usuarios.ver',
                'available' => false,
                'phase' => 'Fase 3',
            ],
            [
                'key' => 'categorias',
                'group' => 'Catálogos',
                'label' => 'Categorías',
                'href' => '/categorias',
                'icon' => 'Tags',
                'permission' => 'categorias.ver',
                'available' => false,
                'phase' => 'Fase 3',
            ],
            [
                'key' => 'marcas',
                'group' => 'Catálogos',
                'label' => 'Marcas',
                'href' => '/marcas',
                'icon' => 'Bookmark',
                'permission' => 'marcas.ver',
                'available' => false,
                'phase' => 'Fase 3',
            ],
            [
                'key' => 'modelos',
                'group' => 'Catálogos',
                'label' => 'Modelos',
                'href' => '/modelos',
                'icon' => 'Cpu',
                'permission' => 'modelos.ver',
                'available' => false,
                'phase' => 'Fase 3',
            ],
            [
                'key' => 'equipos',
                'group' => 'Inventario',
                'label' => 'Equipos y unidades',
                'href' => '/equipos',
                'icon' => 'Laptop',
                'permission' => 'equipos.ver',
                'available' => false,
                'phase' => 'Fase 3',
            ],
            [
                'key' => 'mis-prestamos',
                'group' => 'Préstamos',
                'label' => 'Mis solicitudes',
                'href' => '/prestamos/mis-solicitudes',
                'icon' => 'ClipboardList',
                'permission' => 'prestamos.ver_propios',
                'available' => false,
                'phase' => 'Fase 4',
            ],
            [
                'key' => 'prestamos-admin',
                'group' => 'Préstamos',
                'label' => 'Gestión de préstamos',
                'href' => '/prestamos',
                'icon' => 'ArrowLeftRight',
                'permission' => 'prestamos.ver_todos',
                'available' => false,
                'phase' => 'Fase 4',
            ],
            [
                'key' => 'bitacora',
                'group' => 'Auditoría y sistema',
                'label' => 'Bitácora',
                'href' => '/bitacora',
                'icon' => 'ScrollText',
                'permission' => 'bitacora.ver_global',
                'available' => false,
                'phase' => 'Fase 5',
            ],
            [
                'key' => 'respaldos',
                'group' => 'Auditoría y sistema',
                'label' => 'Respaldos SQL',
                'href' => '/respaldos',
                'icon' => 'DatabaseBackup',
                'permission' => 'respaldos.ver',
                'available' => false,
                'phase' => 'Fase 5',
            ],
        ];

        $permissions = $user->getAllPermissions()->pluck('name')->all();

        return array_values(array_filter(
            $items,
            fn (array $item) => in_array($item['permission'], $permissions, true)
        ));
    }
}
