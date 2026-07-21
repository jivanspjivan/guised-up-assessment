<?php

namespace App\Http\Resources;

use App\Services\Feed\FeedScore;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FeedPostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $post = $this->resource['post'];
        /** @var FeedScore $score */
        $score = $this->resource['score'];

        return [
            'id' => $post->id,
            'text' => $post->body,
            'image_url' => $post->image_url,
            'author' => new UserResource($post->author),
            'created_at' => $post->created_at?->toISOString(),
            'ranking' => $score->toArray(),
        ];
    }
}
