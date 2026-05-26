<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('contenus', function (Blueprint $table) {
            $table->id('idContenue');
            $table->unsignedBigInteger('jardin_id');
            $table->unsignedBigInteger('plante_id');
            $table->integer('quantite');
            $table->date('date_plantation');
            $table->foreign('jardin_id')->references('NumJ')->on('jardins')->onDelete('cascade');
            $table->foreign('plante_id')->references('NumP')->on('plantes')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contenus');
    }
};
