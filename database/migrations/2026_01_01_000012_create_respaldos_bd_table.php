<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('respaldos_bd', function (Blueprint $table) {
            $table->id('id_respaldo');
            $table->string('nombre_archivo', 150)->unique();
            $table->string('ruta_servidor', 255);
            $table->unsignedBigInteger('tamano_bytes');
            $table->unsignedBigInteger('generado_por')->index('respaldos_bd_generado_por_idx');
            $table->timestamp('created_at')->useCurrent();

            $table->foreign('generado_por', 'respaldos_bd_generado_por_fk')
                ->references('id_usuario')
                ->on('usuarios')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('respaldos_bd');
    }
};
