<?php

namespace App\Services\Feed;

use App\Models\Post;
use Pgvector\Laravel\Vector;

class FeedRanker
{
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

        $postValues = $postVector->toArray();

        if (count($postValues) !== count($interestVector)) {
            return 0.5;
        }

        $dot = 0.0;
        $postMagnitude = 0.0;
        $interestMagnitude = 0.0;

        foreach ($postValues as $index => $value) {
            $postValue = (float) $value;
            $interestValue = $interestVector[$index];
            $dot += $postValue * $interestValue;
            $postMagnitude += $postValue ** 2;
            $interestMagnitude += $interestValue ** 2;
        }

        if ($postMagnitude === 0.0 || $interestMagnitude === 0.0) {
            return 0.5;
        }

        $cosine = $dot / (sqrt($postMagnitude) * sqrt($interestMagnitude));

        return $this->clamp(($cosine + 1) / 2);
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
