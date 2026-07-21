<?php

namespace App\Services\Feed;

use App\Models\Post;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class PersonalizedFeed
{
    public function __construct(
        private readonly FeedRanker $ranker,
        private readonly RelationshipDepthCalculator $relationshipDepth,
        private readonly UserInterestResolver $interestResolver,
    ) {}

    public function forUser(User $user, int $page): LengthAwarePaginator
    {
        $relationships = $this->relationshipDepth->forUser($user);
        $interestVector = $this->interestResolver->forUser($user);

        $ranked = Post::query()
            ->with('author')
            ->where('created_at', '>=', now()->subDays((int) config('feed.candidate_age_days')))
            ->latest()
            ->limit((int) config('feed.candidate_limit'))
            ->get()
            ->map(function (Post $post) use ($relationships, $interestVector): array {
                $score = $this->ranker->score(
                    $post,
                    $relationships[$post->user_id] ?? 0.0,
                    $interestVector,
                );

                return ['post' => $post, 'score' => $score];
            })
            ->sort(function (array $left, array $right): int {
                $scoreComparison = $right['score']->total <=> $left['score']->total;

                if ($scoreComparison !== 0) {
                    return $scoreComparison;
                }

                $timeComparison = $right['post']->created_at->getTimestamp()
                    <=> $left['post']->created_at->getTimestamp();

                return $timeComparison !== 0
                    ? $timeComparison
                    : $right['post']->id <=> $left['post']->id;
            })
            ->values();

        $perPage = (int) config('feed.per_page');

        return new LengthAwarePaginator(
            $ranked->forPage($page, $perPage)->values(),
            $ranked->count(),
            $perPage,
            $page,
            [
                'path' => request()->url(),
                'query' => request()->query(),
            ],
        );
    }
}
