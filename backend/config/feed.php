<?php

return [
    'per_page' => 20,
    'candidate_limit' => 500,
    'candidate_age_days' => 90,
    'recency_half_life_days' => 7,
    'relationship_half_life_days' => 30,
    'relationship_normalizer' => 10,

    'weights' => [
        'authenticity' => 0.30,
        'relationship' => 0.30,
        'semantic' => 0.25,
        'recency' => 0.15,
    ],

    'interaction_weights' => [
        'view' => 1,
        'reaction' => 3,
        'reply' => 5,
    ],
];
