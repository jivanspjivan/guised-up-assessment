<?php

namespace Tests\Feature\Feed;

use App\Enums\InteractionType;
use App\Models\Interaction;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PersonalizedFeedTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_posts_from_a_stronger_relationship_rank_first(): void
    {
        Carbon::setTestNow('2026-07-21 12:00:00');
        $viewer = User::factory()->create();
        $closeAuthor = User::factory()->create();
        $otherAuthor = User::factory()->create();
        $closePost = Post::factory()->for($closeAuthor, 'author')->create([
            'body' => 'Post from a close connection',
            'authenticity_score' => 0.5,
            'created_at' => now(),
        ]);
        Post::factory()->for($otherAuthor, 'author')->create([
            'body' => 'Equivalent post from another person',
            'authenticity_score' => 0.5,
            'created_at' => now(),
        ]);
        Interaction::factory()->for($viewer)->for($closePost)->create([
            'type' => InteractionType::Reply,
            'created_at' => now(),
        ]);
        Sanctum::actingAs($viewer);

        $this->getJson('/api/feed')
            ->assertOk()
            ->assertJsonPath('data.0.id', $closePost->id)
            ->assertJsonPath('data.0.author.id', $closeAuthor->id)
            ->assertJsonMissingPath('data.0.author.email')
            ->assertJsonPath('data.0.ranking.relationship', 0.333333);
    }

    public function test_semantically_similar_post_ranks_first(): void
    {
        Carbon::setTestNow('2026-07-21 12:00:00');
        $viewer = User::factory()->create();
        $author = User::factory()->create();
        $positiveVector = array_fill(0, 384, 0.0);
        $negativeVector = array_fill(0, 384, 0.0);
        $positiveVector[0] = 1.0;
        $negativeVector[0] = -1.0;

        $viewer->interestProfile()->create([
            'embedding' => $positiveVector,
            'computed_at' => now(),
        ]);
        $similar = Post::factory()->for($author, 'author')->create([
            'body' => 'Semantically similar',
            'authenticity_score' => 0.5,
            'embedding' => $positiveVector,
            'created_at' => now(),
        ]);
        Post::factory()->for($author, 'author')->create([
            'body' => 'Semantically opposite',
            'authenticity_score' => 0.5,
            'embedding' => $negativeVector,
            'created_at' => now(),
        ]);
        Sanctum::actingAs($viewer);

        $this->getJson('/api/feed')
            ->assertOk()
            ->assertJsonPath('data.0.id', $similar->id)
            ->assertJsonPath('data.0.ranking.semantic', 1);
    }

    public function test_recent_post_wins_when_other_signals_are_equal(): void
    {
        Carbon::setTestNow('2026-07-21 12:00:00');
        $viewer = User::factory()->create();
        $author = User::factory()->create();
        $recent = Post::factory()->for($author, 'author')->create([
            'body' => 'Recent post',
            'authenticity_score' => 0.5,
            'created_at' => now(),
        ]);
        Post::factory()->for($author, 'author')->create([
            'body' => 'Older post',
            'authenticity_score' => 0.5,
            'created_at' => now()->subDays(14),
        ]);
        Sanctum::actingAs($viewer);

        $this->getJson('/api/feed')
            ->assertOk()
            ->assertJsonPath('data.0.id', $recent->id)
            ->assertJsonPath('data.0.ranking.recency', 1);
    }

    public function test_feed_returns_twenty_posts_per_page(): void
    {
        Carbon::setTestNow('2026-07-21 12:00:00');
        $viewer = User::factory()->create();
        $author = User::factory()->create();
        Post::factory(25)->for($author, 'author')->create(['created_at' => now()]);
        Sanctum::actingAs($viewer);

        $this->getJson('/api/feed?page=1')
            ->assertOk()
            ->assertJsonCount(20, 'data')
            ->assertJsonPath('meta.total', 25)
            ->assertJsonPath('meta.per_page', 20)
            ->assertJsonPath('meta.current_page', 1);

        $this->getJson('/api/feed?page=2')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('meta.current_page', 2);
    }

    public function test_old_posts_are_excluded_and_authentication_is_required(): void
    {
        Carbon::setTestNow('2026-07-21 12:00:00');
        $author = User::factory()->create();
        Post::factory()->for($author, 'author')->create([
            'created_at' => now()->subDays(91),
        ]);

        $this->getJson('/api/feed')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/feed')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/feed?page=0')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('page');
    }
}
