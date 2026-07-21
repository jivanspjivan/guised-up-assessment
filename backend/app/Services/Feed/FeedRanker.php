<?php

namespace App\Services\Feed;

use App\Models\Post;
use App\Services\Embeddings\CosineSimilarity;
use Pgvector\Laravel\Vector;

class FeedRanker
{
    public function __construct(
        private readonly CosineSimilarity $cosineSimilarity,
    ) {}

    /**
     * @param  list<float>|null  $interestVector
     */
    public function score(
        Post $post,
        float $relationship,
        ?array $interestVector,
    ): FeedScore {
        $authenticity = $this->clamp((float) $post->authenticity_score);
        $relationship = $this->clamp($relationship);
        $semantic = $this->semanticSimilarity($post->embedding, $interestVector);
        $recency = $this->recency($post);
        $weights = config('feed.weights');

        $total =
            ($authenticity * $weights['authenticity'])
            + ($relationship * $weights['relationship'])
            + ($semantic * $weights['semantic'])
            + ($recency * $weights['recency']);

        return new FeedScore(
            round($total, 6),
            round($authenticity, 6),
            round($relationship, 6),
            round($semantic, 6),
            round($recency, 6),
        );
    }

    /**
     * @param  list<float>|null  $interestVector
     */
    private function semanticSimilarity(?Vector $postVector, ?array $interestVector): float
    {
        if (! $postVector || ! $interestVector) {
            return 0.5;
        }

        return $this->cosineSimilarity->normalized(
            $postVector->toArray(),
            $interestVector,
        ) ?? 0.5;
    }

    private function recency(Post $post): float
    {
        $ageDays = max($post->created_at->diffInSeconds(now()) / 86400, 0);
        $halfLifeDays = (float) config('feed.recency_half_life_days');

        return exp(-log(2) * $ageDays / $halfLifeDays);
    }

    private function clamp(float $value): float
    {
        return min(max($value, 0.0), 1.0);
    }
}
