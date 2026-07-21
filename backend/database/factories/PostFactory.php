<?php

namespace Database\Factories;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Post>
 */
class PostFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'body' => fake()->paragraphs(fake()->numberBetween(1, 3), true),
            'image_url' => fake()->boolean(35) ? fake()->imageUrl() : null,
            'authenticity_score' => fake()->randomFloat(4, 0.35, 0.95),
            'embedding' => null,
            'embedding_model' => null,
            'created_at' => fake()->dateTimeBetween('-45 days'),
        ];
    }
}
