<?php

namespace Tests\Feature\Interactions;

use App\Enums\InteractionType;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CreateInteractionTest extends TestCase
{
    use RefreshDatabase;

    public function test_views_and_replies_are_recorded_as_repeatable_events(): void
    {
        $user = User::factory()->create();
        $post = Post::factory()->create();
        Sanctum::actingAs($user);

        foreach ([InteractionType::View, InteractionType::View, InteractionType::Reply] as $type) {
            $this->postJson('/api/interactions', [
                'post_id' => $post->id,
                'type' => $type->value,
            ])->assertCreated()
                ->assertJsonPath('data.type', $type->value);
        }

        $this->assertDatabaseCount('interactions', 3);
    }

    public function test_duplicate_reaction_returns_the_existing_interaction(): void
    {
        $user = User::factory()->create();
        $post = Post::factory()->create();
        Sanctum::actingAs($user);

        $first = $this->postJson('/api/interactions', [
            'post_id' => $post->id,
            'type' => InteractionType::Reaction->value,
        ])->assertCreated();

        $second = $this->postJson('/api/interactions', [
            'post_id' => $post->id,
            'type' => InteractionType::Reaction->value,
        ])->assertOk();

        $this->assertSame($first->json('data.id'), $second->json('data.id'));
        $this->assertDatabaseCount('interactions', 1);
    }

    public function test_invalid_type_and_missing_post_are_rejected(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/interactions', [
            'post_id' => 999999,
            'type' => 'share',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['post_id', 'type']);
    }

    public function test_unauthenticated_user_cannot_record_an_interaction(): void
    {
        $post = Post::factory()->create();

        $this->postJson('/api/interactions', [
            'post_id' => $post->id,
            'type' => InteractionType::View->value,
        ])->assertUnauthorized();

        $this->assertDatabaseCount('interactions', 0);
    }
}
