<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Changes role from enum('garden','plant') to a plain string
     * so users can hold multiple roles e.g. "garden,plant" or "" (viewer).
     */
    public function up(): void
    {
        // SQLite does not support ALTER COLUMN directly, so we recreate the column.
        // Step 1: add a temporary string column
        Schema::table('users', function (Blueprint $table) {
            $table->string('role_new')->default('');
        });

        // Step 2: copy existing data
        DB::statement('UPDATE users SET role_new = COALESCE(role, "")');

        // Step 3: drop old enum column
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });

        // Step 4: rename new column to role
        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('role_new', 'role');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Convert back — values not matching enum will become 'plant' (default)
        Schema::table('users', function (Blueprint $table) {
            $table->string('role_old')->default('plant');
        });

        DB::statement('UPDATE users SET role_old = CASE WHEN role IN ("garden","plant") THEN role ELSE "plant" END');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('role_old', 'role');
        });
    }
};
