<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auditoria_devoluciones', function (Blueprint $table) {
            $table->id('id_auditoria');
            $table->string('ubicacion', 150);
            $table->dateTime('fecha_dev')->useCurrent();
            $table->enum('est_recepcion', ['Óptimo', 'Con daños leves', 'Dañado'])
                ->index('auditoria_devoluciones_est_recepcion_idx');
            $table->text('observaciones')->nullable();
            $table->unsignedBigInteger('id_detalle')->unique('auditoria_devoluciones_id_detalle_unique');
            $table->unsignedBigInteger('auditado_por')->index('auditoria_devoluciones_auditado_por_idx');
            $table->timestamps();

            $table->foreign('id_detalle', 'auditoria_devoluciones_id_detalle_fk')
                ->references('id_detalle')
                ->on('detalle_prestamos')
                ->cascadeOnUpdate()
                ->restrictOnDelete();

            $table->foreign('auditado_por', 'auditoria_devoluciones_auditado_por_fk')
                ->references('id_usuario')
                ->on('usuarios')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auditoria_devoluciones');
    }
};
