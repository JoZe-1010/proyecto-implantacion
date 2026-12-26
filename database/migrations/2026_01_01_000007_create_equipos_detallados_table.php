<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('equipos_detallados', function (Blueprint $table) {
            $table->id('id_equipo_det');
            $table->string('codigo', 30)->unique();
            $table->string('num_serie', 100)->unique();
            $table->enum('est_disponib', ['Disponible', 'Reservado', 'En uso', 'En mantenimiento'])
                ->default('Disponible')
                ->index('equipos_detallados_est_disponib_idx');
            $table->string('foto_equipo', 255)->nullable();
            $table->unsignedBigInteger('id_equipo')->index('equipos_detallados_id_equipo_idx');
            $table->unsignedBigInteger('id_modelo')->index('equipos_detallados_id_modelo_idx');
            $table->timestamps();

            $table->foreign('id_equipo', 'equipos_detallados_id_equipo_fk')
                ->references('id_equipo')
                ->on('equipos')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->foreign('id_modelo', 'equipos_detallados_id_modelo_fk')
                ->references('id_modelo')
                ->on('modelos')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('equipos_detallados');
    }
};
