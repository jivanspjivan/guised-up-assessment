<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DatabaseSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_feed_tables_have_the_required_columns(): void
    {
        $this->assertTrue(Schema::hasColumns('posts', [
            'user_id',
            'body',
            'image_url',
            'authenticity_score',
            'embedding',
            'embedding_model',
        ]));

        $this->assertTrue(Schema::hasColumns('interactions', [
            'user_id',
            'post_id',
            'type',
        ]));

        $this->assertTrue(Schema::hasColumns('user_interest_profiles', [
            'user_id',
            'embedding',
            'computed_at',
        ]));
    }
}
