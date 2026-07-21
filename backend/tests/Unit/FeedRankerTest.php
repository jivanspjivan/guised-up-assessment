<?php

namespace Tests\Unit;

use App\Models\Post;
use App\Services\Feed\FeedRanker;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class FeedRankerTest extends TestCase
{
    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_total_is_the_documented_weighted_sum(): void
    {
        Carbon::setTestNow('2026-07-21 12:00:00');
        $post = new Post([
            'authenticity_score' => 0.8,
            'embedding' => null,
        ]);
        $post->created_at = now();

        $score = app(FeedRanker::class)->score($post, 0.6, null);

        $this->assertSame(0.695, $score->total);
        $this->assertSame(0.8, $score->authenticity);
        $this->assertSame(0.6, $score->relationship);
        $this->assertSame(0.5, $score->semantic);
        $this->assertSame(1.0, $score->recency);
    }

    public function test_more_authentic_post_scores_higher_when_other_signals_match(): void
    {
        Carbon::setTestNow('2026-07-21 12:00:00');
        $ranker = app(FeedRanker::class);
        $high = new Post(['authenticity_score' => 0.9]);
        $low = new Post(['authenticity_score' => 0.2]);
        $high->created_at = now();
        $low->created_at = now();

        $this->assertGreaterThan(
            $ranker->score($low, 0.0, null)->total,
            $ranker->score($high, 0.0, null)->total,
        );
    }
}
