<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('body');
            $table->string('image_url', 2048)->nullable();
            $table->decimal('authenticity_score', 5, 4)->default(0.5);

            if (DB::getDriverName() === 'pgsql') {
                $table->vector('embedding', 384)->nullable();
            } else {
                $table->json('embedding')->nullable();
            }

            $table->string('embedding_model')->nullable();
            $table->timestamps();

            $table->index('created_at');
            $table->index(['user_id', 'created_at']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement(
                'CREATE INDEX posts_embedding_hnsw_index '
                .'ON posts USING hnsw (embedding vector_cosine_ops)'
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
