<?php

namespace App\Services\Feed;

final readonly class FeedScore
{
    public function __construct(
        public float $total,
        public float $authenticity,
        public float $relationship,
        public float $semantic,
        public float $recency,
    ) {}

    public function toArray(): array
    {
        return [
            'total' => $this->total,
            'authenticity' => $this->authenticity,
            'relationship' => $this->relationship,
            'semantic' => $this->semantic,
            'recency' => $this->recency,
        ];
    }
}
