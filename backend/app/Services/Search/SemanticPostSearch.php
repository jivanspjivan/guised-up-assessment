<?php

namespace App\Services\Search;

use App\Models\Post;
use App\Services\Embeddings\CosineSimilarity;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Pgvector\Laravel\Vector;

class SemanticPostSearch
{
    public function __construct(
        private readonly CosineSimilarity $cosineSimilarity,
    ) {}

    /**
     * @param  list<float>  $queryVector
     * @return Collection<int, array{post: Post, similarity: float}>
     */
    public function search(array $queryVector): Collection
    {
        if (DB::getDriverName() === 'pgsql') {
            return $this->searchPostgres($queryVector);
        }

        return $this->searchInMemory($queryVector);
    }

    /**
     * @param  list<float>  $queryVector
     * @return Collection<int, array{post: Post, similarity: float}>
     */
    private function searchPostgres(array $queryVector): Collection
    {
        $vector = (string) new Vector($queryVector);

        return Post::query()
            ->with('author')
            ->whereNotNull('embedding')
            ->select('posts.*')
            ->selectRaw('1 - ((embedding <=> ?::vector) / 2) AS similarity', [$vector])
            ->orderByRaw('embedding <=> ?::vector ASC', [$vector])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit((int) config('search.result_limit'))
            ->get()
            ->map(fn (Post $post): array => [
                'post' => $post,
                'similarity' => $this->clamp((float) $post->getAttribute('similarity')),
            ]);
    }

    /**
     * @param  list<float>  $queryVector
     * @return Collection<int, array{post: Post, similarity: float}>
     */
    private function searchInMemory(array $queryVector): Collection
    {
        return Post::query()
            ->with('author')
            ->whereNotNull('embedding')
            ->latest()
            ->limit((int) config('search.fallback_candidate_limit'))
            ->get()
            ->map(function (Post $post) use ($queryVector): array {
                return [
                    'post' => $post,
                    'similarity' => $this->cosineSimilarity->normalized(
                        $queryVector,
                        $post->embedding->toArray(),
                    ) ?? 0.0,
                ];
            })
            ->sort(function (array $left, array $right): int {
                $similarityComparison = $right['similarity'] <=> $left['similarity'];

                if ($similarityComparison !== 0) {
                    return $similarityComparison;
                }

                $timeComparison = $right['post']->created_at->getTimestamp()
                    <=> $left['post']->created_at->getTimestamp();

                return $timeComparison !== 0
                    ? $timeComparison
                    : $right['post']->id <=> $left['post']->id;
            })
            ->take((int) config('search.result_limit'))
            ->values();
    }

    private function clamp(float $value): float
    {
        return round(min(max($value, 0.0), 1.0), 6);
    }
}
