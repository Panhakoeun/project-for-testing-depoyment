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
        Schema::table('tasks', function (Blueprint $table) {
            if (Schema::hasColumn('tasks', 'tittle') && ! Schema::hasColumn('tasks', 'title')) {
                $table->renameColumn('tittle', 'title');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            if (Schema::hasColumn('tasks', 'title') && ! Schema::hasColumn('tasks', 'tittle')) {
                $table->renameColumn('title', 'tittle');
            }
        });
    }
};
