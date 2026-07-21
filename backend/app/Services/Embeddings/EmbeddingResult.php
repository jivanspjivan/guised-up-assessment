<?php

namespace App\Services\Embeddings;

final readonly class EmbeddingResult
{
    /**
     * @param  list<float>  $vector
     */
    public function __construct(
        public array $vector,
        public string $model,
    ) {}
}
