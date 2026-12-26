<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\Usuario;
use Illuminate\Database\Seeder;

class UsuarioSeeder extends Seeder
{
    public function run(): void
    {
        $rolAdmin = Role::where('nombre', 'administrador_almacen')->firstOrFail();
        $rolProfesor = Role::where('nombre', 'profesor')->firstOrFail();
        $rolEstudiante = Role::where('nombre', 'estudiante')->firstOrFail();

        $admin = Usuario::updateOrCreate(
            ['cedula' => '12345678'],
            [
                'codigo' => 'USR-001',
                'nombre' => 'Carlos',
                'apellido' => 'Mendoza',
                'email' => 'admin@spl.edu',
                'password' => 'AdminSPL2026*',
                'must_change_password' => false,
                'activo' => true,
                'id_rol' => $rolAdmin->id_rol,
            ]
        );
        $admin->syncRoles([$rolAdmin]);

        $profesor = Usuario::updateOrCreate(
            ['cedula' => '20111222'],
            [
                'codigo' => 'USR-002',
                'nombre' => 'Elena',
                'apellido' => 'Rodríguez',
                'email' => 'profesor@spl.edu',
                'password' => 'Profesor2026*',
                'must_change_password' => true,
                'activo' => true,
                'id_rol' => $rolProfesor->id_rol,
            ]
        );
        $profesor->syncRoles([$rolProfesor]);

        $estudiante = Usuario::updateOrCreate(
            ['cedula' => '30333444'],
            [
                'codigo' => 'USR-003',
                'nombre' => 'Luis',
                'apellido' => 'Paredes',
                'email' => 'estudiante@spl.edu',
                'password' => 'Estudiante2026*',
                'must_change_password' => true,
                'activo' => true,
                'id_rol' => $rolEstudiante->id_rol,
            ]
        );
        $estudiante->syncRoles([$rolEstudiante]);
    }
}
