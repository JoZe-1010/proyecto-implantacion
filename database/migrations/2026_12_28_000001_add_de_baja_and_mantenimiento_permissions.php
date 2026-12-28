<?php

use App\Models\Role;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql' || DB::getDriverName() === 'mariadb') {
            DB::statement(
                "ALTER TABLE equipos_detallados MODIFY COLUMN est_disponib ENUM('Disponible','Reservado','En uso','En mantenimiento','De baja') NOT NULL DEFAULT 'Disponible'"
            );
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permVer = Permission::firstOrCreate(['name' => 'mantenimiento.ver', 'guard_name' => 'web']);
        $permResolver = Permission::firstOrCreate(['name' => 'mantenimiento.resolver', 'guard_name' => 'web']);

        $adminRole = Role::where('name', 'administrador_almacen')->first();
        if ($adminRole) {
            $adminRole->givePermissionTo([$permVer, $permResolver]);
        }

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }

    public function down(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permVer = Permission::where('name', 'mantenimiento.ver')->first();
        $permResolver = Permission::where('name', 'mantenimiento.resolver')->first();
        if ($permVer) {
            $permVer->delete();
        }
        if ($permResolver) {
            $permResolver->delete();
        }

        if (DB::getDriverName() === 'mysql' || DB::getDriverName() === 'mariadb') {
            DB::table('equipos_detallados')
                ->where('est_disponib', 'De baja')
                ->update(['est_disponib' => 'En mantenimiento']);

            DB::statement(
                "ALTER TABLE equipos_detallados MODIFY COLUMN est_disponib ENUM('Disponible','Reservado','En uso','En mantenimiento') NOT NULL DEFAULT 'Disponible'"
            );
        }
    }
};
