<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SearchResultResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $post = $this->resource['post'];

        return [
            'id' => $post->id,
            'text' => $post->body,
            'image_url' => $post->image_url,
            'author' => new UserResource($post->author),
            'similarity' => round($this->resource['similarity'], 6),
            'created_at' => $post->created_at?->toISOString(),
        ];
    }
}
