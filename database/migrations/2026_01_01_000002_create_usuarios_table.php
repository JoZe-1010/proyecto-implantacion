<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('usuarios', function (Blueprint $table) {
            $table->id('id_usuario');
            $table->string('codigo', 20)->unique();
            $table->string('nombre', 100);
            $table->string('apellido', 100);
            $table->string('cedula', 20)->unique();
            $table->string('email', 150)->unique();
            $table->string('password');
            $table->boolean('must_change_password')->default(true);
            $table->string('foto_perfil', 255)->nullable();
            $table->boolean('activo')->default(true)->index('usuarios_activo_idx');
            $table->unsignedBigInteger('id_rol')->index('usuarios_id_rol_idx');
            $table->rememberToken();
            $table->timestamps();

            $table->foreign('id_rol', 'usuarios_id_rol_fk')
                ->references('id_rol')
                ->on('roles')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('usuarios');
    }
};
