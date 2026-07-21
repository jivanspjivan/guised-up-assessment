<?php

namespace App\Services\Posts;

class AuthenticityScorer
{
    public function score(string $text, ?string $imageUrl = null): float
    {
        $score = 0.5;
        $length = mb_strlen(trim($text));

        if ($length >= 40) {
            $score += 0.12;
        }

        if ($length >= 120) {
            $score += 0.08;
        }

        if (preg_match('/\b(i|i\'m|i\'ve|me|my|we|our)\b/iu', $text) === 1) {
            $score += 0.1;
        }

        $hashtagCount = preg_match_all('/#\p{L}[\p{L}\p{N}_]*/u', $text);
        $score -= min(max($hashtagCount - 2, 0) * 0.05, 0.2);

        $linkCount = preg_match_all('/https?:\/\/\S+/iu', $text);
        $score -= min(max($linkCount - 1, 0) * 0.1, 0.2);

        if (preg_match('/\b(buy now|limited offer|sponsored|use my code)\b/iu', $text) === 1) {
            $score -= 0.15;
        }

        if (preg_match('/!{4,}/', $text) === 1) {
            $score -= 0.05;
        }

        return round(min(max($score, 0.0), 1.0), 4);
    }
}
