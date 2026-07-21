<?php

namespace Tests\Feature\Posts;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CreatePostTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_create_a_post_with_an_embedding(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        Http::fake([
            '*/embed' => Http::response([
                'embedding' => array_fill(0, 384, 0.125),
                'dimensions' => 384,
                'model' => 'sentence-transformers/all-MiniLM-L6-v2',
            ]),
        ]);

        $response = $this->postJson('/api/posts', [
            'text' => 'I got completely lost on my first solo trip, but a kind stranger helped me find the station.',
            'image_url' => 'https://example.com/trip.jpg',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.author.id', $user->id)
            ->assertJsonPath('data.image_url', 'https://example.com/trip.jpg')
            ->assertJsonPath('data.embedding_model', 'sentence-transformers/all-MiniLM-L6-v2')
            ->assertJsonMissingPath('data.embedding');

        $this->assertDatabaseHas('posts', [
            'user_id' => $user->id,
            'body' => 'I got completely lost on my first solo trip, but a kind stranger helped me find the station.',
            'embedding_model' => 'sentence-transformers/all-MiniLM-L6-v2',
        ]);

        Http::assertSent(fn (Request $request): bool => $request->url() === 'http://127.0.0.1:8001/embed'
            && $request['text'] === 'I got completely lost on my first solo trip, but a kind stranger helped me find the station.');
    }

    public function test_invalid_post_content_is_rejected_before_embedding(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        Http::fake();

        $this->postJson('/api/posts', [
            'text' => '',
            'image_url' => 'not-a-url',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['text', 'image_url']);

        Http::assertNothingSent();
        $this->assertDatabaseCount('posts', 0);
    }

    public function test_embedding_failure_does_not_create_a_partial_post(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        Http::fake([
            '*/embed' => Http::response(['message' => 'unavailable'], 503),
        ]);

        $this->postJson('/api/posts', [
            'text' => 'A valid post that should not be stored when embedding fails.',
        ])->assertServiceUnavailable()
            ->assertJsonPath(
                'message',
                'Text processing is temporarily unavailable. Please try again.',
            );

        $this->assertDatabaseCount('posts', 0);
    }

    public function test_invalid_embedding_dimensions_are_rejected(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        Http::fake([
            '*/embed' => Http::response([
                'embedding' => [0.1, 0.2],
                'model' => 'wrong-model-output',
            ]),
        ]);

        $this->postJson('/api/posts', [
            'text' => 'Another valid post that should not be stored.',
        ])->assertServiceUnavailable();

        $this->assertDatabaseCount('posts', 0);
    }

    public function test_unauthenticated_user_cannot_create_a_post(): void
    {
        Http::fake();

        $this->postJson('/api/posts', [
            'text' => 'This request has no token.',
        ])->assertUnauthorized();

        Http::assertNothingSent();
    }
}
