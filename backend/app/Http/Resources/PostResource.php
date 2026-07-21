<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'text' => $this->body,
            'image_url' => $this->image_url,
            'authenticity_score' => $this->authenticity_score,
            'embedding_model' => $this->embedding_model,
            'author' => new UserResource($this->whenLoaded('author')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
