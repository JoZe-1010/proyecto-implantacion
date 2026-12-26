<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bitacora_movimientos', function (Blueprint $table) {
            $table->id('id_bitacora');
            $table->unsignedBigInteger('id_usuario')->nullable()->index('bitacora_movimientos_id_usuario_idx');
            $table->string('modulo', 60);
            $table->string('accion', 60);
            $table->string('entidad', 80);
            $table->unsignedBigInteger('id_entidad')->nullable();
            $table->text('descripcion_resumen');
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent()->index('bitacora_movimientos_created_at_idx');

            $table->index(['modulo', 'accion'], 'bitacora_movimientos_modulo_accion_idx');

            $table->foreign('id_usuario', 'bitacora_movimientos_id_usuario_fk')
                ->references('id_usuario')
                ->on('usuarios')
                ->cascadeOnUpdate()
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bitacora_movimientos');
    }
};
