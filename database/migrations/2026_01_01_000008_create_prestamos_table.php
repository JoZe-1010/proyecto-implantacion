<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prestamos', function (Blueprint $table) {
            $table->id('id_prestamo');
            $table->dateTime('fecha_solic')->useCurrent();
            $table->dateTime('fecha_inic')->nullable();
            $table->dateTime('fecha_estimada_dev');
            $table->enum('estado', ['Pendiente', 'Aprobado', 'Rechazado', 'En curso', 'Finalizado', 'En revisión'])
                ->default('Pendiente')
                ->index('prestamos_estado_idx');
            $table->text('motivo_rechazo')->nullable();
            $table->unsignedBigInteger('id_usuario')->index('prestamos_id_usuario_idx');
            $table->unsignedBigInteger('aprobado_por')->nullable()->index('prestamos_aprobado_por_idx');
            $table->timestamps();

            $table->index(['fecha_solic', 'fecha_estimada_dev'], 'prestamos_fechas_idx');

            $table->foreign('id_usuario', 'prestamos_id_usuario_fk')
                ->references('id_usuario')
                ->on('usuarios')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->foreign('aprobado_por', 'prestamos_aprobado_por_fk')
                ->references('id_usuario')
                ->on('usuarios')
                ->cascadeOnUpdate()
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prestamos');
    }
};
