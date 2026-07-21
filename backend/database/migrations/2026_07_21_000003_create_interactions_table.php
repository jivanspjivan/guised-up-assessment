<?php

use App\Enums\InteractionType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('interactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('post_id')->constrained()->cascadeOnDelete();
            $table->enum('type', array_column(InteractionType::cases(), 'value'));
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
            $table->index(['post_id', 'type']);
            $table->index(['user_id', 'post_id', 'type']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement(
                'CREATE UNIQUE INDEX interactions_unique_reaction_index '
                ."ON interactions (user_id, post_id) WHERE type = 'reaction'"
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('interactions');
    }
};
