<?php

namespace Database\Seeders;

use App\Enums\InteractionType;
use App\Models\Interaction;
use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $jivan = User::factory()->create([
            'name' => 'Jivan Paratpure',
            'username' => 'jivan',
            'email' => 'jivan@example.com',
            'password' => 'password',
        ]);

        $maya = User::factory()->create([
            'name' => 'Maya Sharma',
            'username' => 'maya',
            'email' => 'maya@example.com',
            'password' => 'password',
        ]);

        $mayaPosts = Post::factory(15)->for($maya, 'author')->create();
        Post::factory(10)->for($jivan, 'author')->create();

        $mayaPosts->take(8)->each(function (Post $post) use ($jivan): void {
            Interaction::factory()->for($jivan)->for($post)->create([
                'type' => InteractionType::View,
            ]);
        });

        $mayaPosts->take(4)->each(function (Post $post) use ($jivan): void {
            Interaction::factory()->for($jivan)->for($post)->create([
                'type' => InteractionType::Reply,
            ]);
        });

        $mayaPosts->take(3)->each(function (Post $post) use ($jivan): void {
            Interaction::factory()->for($jivan)->for($post)->create([
                'type' => InteractionType::Reaction,
            ]);
        });
    }
}
