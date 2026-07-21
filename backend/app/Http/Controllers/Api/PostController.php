<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Posts\StorePostRequest;
use App\Http\Resources\PostResource;
use App\Services\Embeddings\EmbeddingClient;
use App\Services\Posts\AuthenticityScorer;
use Illuminate\Http\JsonResponse;

class PostController extends Controller
{
    public function store(
        StorePostRequest $request,
        EmbeddingClient $embeddingClient,
        AuthenticityScorer $authenticityScorer,
    ): JsonResponse {
        $validated = $request->validated();
        $embedding = $embeddingClient->embed($validated['text']);

        $post = $request->user()->posts()->create([
            'body' => $validated['text'],
            'image_url' => $validated['image_url'] ?? null,
            'authenticity_score' => $authenticityScorer->score(
                $validated['text'],
                $validated['image_url'] ?? null,
            ),
            'embedding' => $embedding->vector,
            'embedding_model' => $embedding->model,
        ]);

        return (new PostResource($post->load('author')))
            ->response()
            ->setStatusCode(201);
    }
}
