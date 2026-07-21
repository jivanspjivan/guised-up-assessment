<?php

namespace Tests\Unit;

use App\Services\Embeddings\CosineSimilarity;
use PHPUnit\Framework\TestCase;

class CosineSimilarityTest extends TestCase
{
    public function test_similarity_is_normalized_between_zero_and_one(): void
    {
        $cosine = new CosineSimilarity;

        $this->assertSame(1.0, $cosine->normalized([1.0, 0.0], [1.0, 0.0]));
        $this->assertSame(0.5, $cosine->normalized([1.0, 0.0], [0.0, 1.0]));
        $this->assertSame(0.0, $cosine->normalized([1.0, 0.0], [-1.0, 0.0]));
    }

    public function test_invalid_or_zero_vectors_have_no_similarity(): void
    {
        $cosine = new CosineSimilarity;

        $this->assertNull($cosine->normalized([], []));
        $this->assertNull($cosine->normalized([1.0], [1.0, 2.0]));
        $this->assertNull($cosine->normalized([0.0, 0.0], [1.0, 0.0]));
    }
}
