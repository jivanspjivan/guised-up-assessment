<?php

namespace Tests\Feature\Search;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SemanticSearchTest extends TestCase
{
    use RefreshDatabase;

    public function test_results_are_ordered_by_semantic_similarity(): void
    {
        $viewer = User::factory()->create();
        $author = User::factory()->create();
        Sanctum::actingAs($viewer);
        $query = $this->vector(1.0, 0.0);
        Http::fake([
            '*/embed' => Http::response([
                'embedding' => $query,
                'dimensions' => 384,
                'model' => 'sentence-transformers/all-MiniLM-L6-v2',
            ]),
        ]);

        $opposite = Post::factory()->for($author, 'author')->create([
            'body' => 'Opposite meaning',
            'embedding' => $this->vector(-1.0, 0.0),
        ]);
        $partlySimilar = Post::factory()->for($author, 'author')->create([
            'body' => 'Partly similar meaning',
            'embedding' => $this->vector(1.0, 1.0),
        ]);
        $mostSimilar = Post::factory()->for($author, 'author')->create([
            'body' => 'Most similar meaning',
            'embedding' => $this->vector(1.0, 0.0),
        ]);
        Post::factory()->for($author, 'author')->create([
            'body' => 'Post without an embedding',
            'embedding' => null,
        ]);

        $response = $this->getJson('/api/search?q=funny%20travel%20stories');

        $response
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.id', $mostSimilar->id)
            ->assertJsonPath('data.0.similarity', 1)
            ->assertJsonPath('data.1.id', $partlySimilar->id)
            ->assertJsonPath('data.2.id', $opposite->id)
            ->assertJsonPath('data.2.similarity', 0)
            ->assertJsonMissingPath('data.0.author.email');

        Http::assertSent(fn (Request $request): bool => $request['text'] === 'funny travel stories');
    }

    public function test_search_returns_at_most_ten_results(): void
    {
        $viewer = User::factory()->create();
        $author = User::factory()->create();
        Sanctum::actingAs($viewer);
        Http::fake([
            '*/embed' => Http::response([
                'embedding' => $this->vector(1.0, 0.0),
                'model' => 'test-model',
            ]),
        ]);
        Post::factory(12)->for($author, 'author')->create([
            'embedding' => $this->vector(1.0, 0.0),
        ]);

        $this->getJson('/api/search?q=travel')
            ->assertOk()
            ->assertJsonCount(10, 'data');
    }

    public function test_query_is_trimmed_and_invalid_queries_do_not_call_embedding_service(): void
    {
        $viewer = User::factory()->create();
        Sanctum::actingAs($viewer);
        Http::fake();

        $this->getJson('/api/search?q=%20%20%20')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('q');

        Http::assertNothingSent();
    }

    public function test_embedding_failure_returns_service_unavailable(): void
    {
        $viewer = User::factory()->create();
        Sanctum::actingAs($viewer);
        Http::fake([
            '*/embed' => Http::response(['message' => 'unavailable'], 503),
        ]);

        $this->getJson('/api/search?q=travel')
            ->assertServiceUnavailable()
            ->assertJsonPath(
                'message',
                'Text processing is temporarily unavailable. Please try again.',
            );
    }

    public function test_authentication_is_required(): void
    {
        Http::fake();

        $this->getJson('/api/search?q=travel')->assertUnauthorized();

        Http::assertNothingSent();
    }

    /**
     * @return list<float>
     */
    private function vector(float $first, float $second): array
    {
        $vector = array_fill(0, 384, 0.0);
        $vector[0] = $first;
        $vector[1] = $second;

        return $vector;
    }
}
