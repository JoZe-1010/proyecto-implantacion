<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('detalle_prestamos', function (Blueprint $table) {
            $table->id('id_detalle');
            $table->unsignedBigInteger('id_prestamo');
            $table->unsignedBigInteger('id_equipo')->index('detalle_prestamos_id_equipo_idx');
            $table->unsignedBigInteger('id_equipo_det')->index('detalle_prestamos_id_equipo_det_idx');
            $table->timestamps();

            $table->unique(['id_prestamo', 'id_equipo_det'], 'detalle_prestamos_prestamo_unidad_unique');

            $table->foreign('id_prestamo', 'detalle_prestamos_id_prestamo_fk')
                ->references('id_prestamo')
                ->on('prestamos')
                ->cascadeOnUpdate()
                ->cascadeOnDelete();

            $table->foreign('id_equipo', 'detalle_prestamos_id_equipo_fk')
                ->references('id_equipo')
                ->on('equipos')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->foreign('id_equipo_det', 'detalle_prestamos_id_equipo_det_fk')
                ->references('id_equipo_det')
                ->on('equipos_detallados')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('detalle_prestamos');
    }
};
