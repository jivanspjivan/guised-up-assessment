<?php

namespace Tests\Unit;

use App\Services\Posts\AuthenticityScorer;
use PHPUnit\Framework\TestCase;

class AuthenticityScorerTest extends TestCase
{
    public function test_personal_specific_text_scores_above_promotional_text(): void
    {
        $scorer = new AuthenticityScorer;

        $personal = $scorer->score(
            'I missed my train this morning, sat beside the platform tea stall, and had a wonderful conversation with the owner.',
        );
        $promotional = $scorer->score(
            'BUY NOW!!!! Limited offer https://one.example https://two.example #sale #deal #offer #sponsored',
        );

        $this->assertGreaterThan($promotional, $personal);
    }

    public function test_score_is_always_bounded_between_zero_and_one(): void
    {
        $scorer = new AuthenticityScorer;
        $spam = str_repeat('BUY NOW!!!! https://example.com #sale ', 100);

        $this->assertGreaterThanOrEqual(0.0, $scorer->score($spam));
        $this->assertLessThanOrEqual(1.0, $scorer->score($spam));
    }
}
