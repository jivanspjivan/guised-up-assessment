<?php

namespace App\Services\Feed;

use App\Models\User;

class RelationshipDepthCalculator
{
    /**
     * @return array<int, float> Scores keyed by post-author user ID.
     */
    public function forUser(User $user): array
    {
        $halfLifeDays = (float) config('feed.relationship_half_life_days');
        $normalizer = (float) config('feed.relationship_normalizer');
        $weights = config('feed.interaction_weights');
        $rawScores = [];

        $interactions = $user->interactions()
            ->with('post:id,user_id')
            ->where('created_at', '>=', now()->subDays((int) config('feed.candidate_age_days')))
            ->get();

        foreach ($interactions as $interaction) {
            if (! $interaction->post) {
                continue;
            }

            $ageDays = max($interaction->created_at->diffInSeconds(now()) / 86400, 0);
            $decay = exp(-log(2) * $ageDays / $halfLifeDays);
            $weight = (float) ($weights[$interaction->type->value] ?? 0);
            $authorId = $interaction->post->user_id;

            $rawScores[$authorId] = ($rawScores[$authorId] ?? 0) + ($weight * $decay);
        }

        return array_map(
            static fn (float $score): float => round($score / ($score + $normalizer), 6),
            $rawScores,
        );
    }
}
