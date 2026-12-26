<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('modelos', function (Blueprint $table) {
            $table->id('id_modelo');
            $table->string('nombre', 100);
            $table->text('especificac')->nullable();
            $table->unsignedBigInteger('id_marca')->index('modelos_id_marca_idx');
            $table->timestamps();

            $table->unique(['nombre', 'id_marca'], 'modelos_nombre_marca_unique');
            $table->foreign('id_marca', 'modelos_id_marca_fk')
                ->references('id_marca')
                ->on('marcas')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('modelos');
    }
};
