<?php

namespace App\Services\Embeddings;

class CosineSimilarity
{
    /**
     * @param  list<float|int>  $left
     * @param  list<float|int>  $right
     */
    public function normalized(array $left, array $right): ?float
    {
        if ($left === [] || count($left) !== count($right)) {
            return null;
        }

        $dot = 0.0;
        $leftMagnitude = 0.0;
        $rightMagnitude = 0.0;

        foreach ($left as $index => $leftValue) {
            $leftValue = (float) $leftValue;
            $rightValue = (float) $right[$index];
            $dot += $leftValue * $rightValue;
            $leftMagnitude += $leftValue ** 2;
            $rightMagnitude += $rightValue ** 2;
        }

        if ($leftMagnitude === 0.0 || $rightMagnitude === 0.0) {
            return null;
        }

        $cosine = $dot / (sqrt($leftMagnitude) * sqrt($rightMagnitude));

        return min(max(($cosine + 1) / 2, 0.0), 1.0);
    }
}
