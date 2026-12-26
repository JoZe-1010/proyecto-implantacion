<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('equipos', function (Blueprint $table) {
            $table->id('id_equipo');
            $table->string('codigo', 20)->unique();
            $table->string('nombre', 150);
            $table->text('descripcion')->nullable();
            $table->string('foto_equipo', 255)->nullable();
            $table->unsignedBigInteger('id_categ')->index('equipos_id_categ_idx');
            $table->timestamps();

            $table->foreign('id_categ', 'equipos_id_categ_fk')
                ->references('id_categ')
                ->on('categorias')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('equipos');
    }
};
