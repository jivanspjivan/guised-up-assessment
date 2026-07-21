<?php

namespace App\Services\Feed;

use App\Models\User;
use Pgvector\Laravel\Vector;

class UserInterestResolver
{
    /**
     * @return list<float>|null
     */
    public function forUser(User $user): ?array
    {
        $profile = $user->interestProfile()->first();

        if ($profile?->embedding instanceof Vector) {
            return array_map('floatval', $profile->embedding->toArray());
        }

        $weights = config('feed.interaction_weights');
        $weightedSum = [];
        $totalWeight = 0.0;

        $interactions = $user->interactions()
            ->with('post:id,user_id,embedding')
            ->where('created_at', '>=', now()->subDays((int) config('feed.candidate_age_days')))
            ->latest()
            ->limit(200)
            ->get();

        foreach ($interactions as $interaction) {
            if (! ($interaction->post?->embedding instanceof Vector)) {
                continue;
            }

            $weight = (float) ($weights[$interaction->type->value] ?? 0);

            foreach ($interaction->post->embedding->toArray() as $index => $value) {
                $weightedSum[$index] = ($weightedSum[$index] ?? 0.0) + ((float) $value * $weight);
            }

            $totalWeight += $weight;
        }

        if ($totalWeight === 0.0) {
            return null;
        }

        ksort($weightedSum);

        return array_values(array_map(
            static fn (float $value): float => $value / $totalWeight,
            $weightedSum,
        ));
    }
}
