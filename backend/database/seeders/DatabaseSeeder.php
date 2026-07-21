<?php

namespace Database\Seeders;

use App\Enums\InteractionType;
use App\Models\Interaction;
use App\Models\Post;
use App\Models\User;
use App\Services\Embeddings\EmbeddingClient;
use App\Services\Posts\AuthenticityScorer;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $users = collect([
            ['name' => 'Jivan Paratpure', 'username' => 'jivan', 'email' => 'jivan@example.com'],
            ['name' => 'Maya Sharma', 'username' => 'maya', 'email' => 'maya@example.com'],
            ['name' => 'Arjun Mehta', 'username' => 'arjun', 'email' => 'arjun@example.com'],
            ['name' => 'Naina Kapoor', 'username' => 'naina', 'email' => 'naina@example.com'],
            ['name' => 'Kabir Rao', 'username' => 'kabir', 'email' => 'kabir@example.com'],
            ['name' => 'Sara Thomas', 'username' => 'sara', 'email' => 'sara@example.com'],
        ])->mapWithKeys(function (array $attributes): array {
            $user = User::factory()->create([
                ...$attributes,
                'password' => 'password',
            ]);

            return [$attributes['username'] => $user];
        });

        $posts = [
            ['maya', 1, 'I took the long route home after work and found a tiny bookstore still open in the rain. The owner recommended a collection of letters between two old friends. I read three pages on the bus and nearly missed my stop.'],
            ['maya', 3, 'My mother taught me her chai recipe today. She never measures anything, so “just enough ginger” became four different experiments and a kitchen full of laughter. The last cup tasted exactly like childhood.'],
            ['maya', 6, 'I left my phone in another room during dinner. Nothing dramatic happened, but the conversation slowed down and somehow became more honest. I want to make that a habit instead of a special occasion.'],
            ['maya', 10, 'First pottery class: the bowl collapsed twice, leaned to one side, and still came home with me. It is imperfect and completely mine. That feels better than making something polished for a photograph.'],
            ['maya', 15, 'A stranger returned the scarf I dropped at the railway station. He ran across the platform just to hand it back, then disappeared into the crowd before I could properly thank him. Small kindnesses stay with you.'],
            ['maya', 22, 'I have been keeping a one-line journal before bed. Most entries are ordinary—good coffee, a difficult call, sunlight on the balcony—but together they feel like proof that ordinary days are full days.'],

            ['arjun', 2, 'The funniest part of our Goa trip was not the beach. It was five adults trying to follow a paper map after every phone battery died. We walked in a circle for an hour and found the best family-run café by accident.'],
            ['arjun', 4, 'I missed an early train and spent two unplanned hours in Pune. Instead of being angry, I found breakfast near the station and spoke with a retired teacher who travels alone every month. The delay became the best part of the day.'],
            ['arjun', 8, 'Travel lesson I keep relearning: plan the first night and leave room for the rest. The stories I remember are always the wrong turns, unexpected invitations, and places that never appeared on the itinerary.'],
            ['arjun', 12, 'My hiking shoes finally gave up halfway through a monsoon trail. A local shopkeeper repaired them with thread, glue, and absolute confidence. They survived the climb and are now too sentimental to replace.'],
            ['arjun', 17, 'We booked the cheapest room in Udaipur and discovered its rooftop had the clearest sunrise view in the neighborhood. Luxury is sometimes hot tea, a plastic chair, and nowhere else you need to be.'],
            ['arjun', 26, 'I used to collect landmarks while travelling. Now I collect sounds: vendors opening shutters, pressure cookers in distant kitchens, station announcements, and friends laughing from the next room.'],

            ['naina', 1, 'I presented an idea at work before it felt perfect. My voice shook for the first minute, but the conversation that followed made the idea much better. Waiting for confidence would have meant never sharing it.'],
            ['naina', 5, 'Today I told my team that I was overwhelmed instead of pretending I had everything under control. No one judged me. We moved two deadlines and finished the important work with far less stress.'],
            ['naina', 9, 'A rejection email arrived for a role I really wanted. I let myself be disappointed, went for a walk, and wrote down what the interview taught me. Progress does not always arrive as good news.'],
            ['naina', 13, 'I am learning to end the workday without earning rest first. The laptop can close while the list is unfinished. There will always be another task; there will not always be another quiet evening with family.'],
            ['naina', 19, 'Mentored a college student who apologized for asking basic questions. I remembered how much time I lost pretending to understand things. Curiosity is not something anyone should have to apologize for.'],
            ['naina', 27, 'My best productivity change this year was deleting a complicated productivity system. Three priorities on paper, one honest break, and fewer notifications have done more than any perfect dashboard.'],

            ['kabir', 2, 'Tried making sourdough after watching one confident video. The first loaf could have been used as construction material. The second was edible. The third disappeared before it cooled. Improvement is deliciously uneven.'],
            ['kabir', 5, 'My father and I cooked Sunday lunch together without agreeing on a single step. He trusts instinct; I trust timers. Somehow the dal was excellent and both of us claimed responsibility.'],
            ['kabir', 7, 'I found the neighborhood fruit seller saving the sweetest mangoes for an elderly customer who comes every Thursday. No announcement, no reward—just a relationship built one ordinary week at a time.'],
            ['kabir', 11, 'Dinner tonight was leftover rice, too much garlic, and whatever vegetables needed rescuing. It looked unremarkable and tasted like exactly what I needed after a long day.'],
            ['kabir', 18, 'A friend brought homemade cake for my birthday and it cracked during the ride over. We ate it directly from the box on the floor. I would choose that memory over a perfect restaurant dessert every time.'],
            ['kabir', 24, 'Learning my grandmother’s recipes has made me notice how much knowledge lives outside written instructions: the sound of hot oil, the smell before spices burn, and the texture that means stop adding water.'],

            ['sara', 3, 'Ran five slow kilometres this morning after weeks away from training. The pace was not impressive, but finishing without criticizing myself felt like a different kind of personal record.'],
            ['sara', 6, 'I skipped the gym and walked with a friend who needed to talk. Health is not only the workout you complete; sometimes it is the person you make time for.'],
            ['sara', 9, 'My balcony garden produced exactly three tomatoes. I checked them every morning like a proud parent and used all three in one sandwich. Objectively inefficient. Emotionally excellent.'],
            ['sara', 14, 'Rest day used to feel like failure. Now I understand that recovery is part of training, not an interruption to it. My body has been asking for kindness more clearly than any fitness tracker.'],
            ['sara', 20, 'Joined a weekend badminton game where everyone was better than me. I missed half the shots and laughed through all of it. Being a beginner is easier when the goal is connection instead of performance.'],
            ['sara', 28, 'I have started walking the last kilometre home. It is enough time to notice the weather, release the workday, and arrive as a person instead of carrying every unfinished task through the door.'],

            ['jivan', 1, 'Spent the evening simplifying a feature I had overbuilt. Removing code felt more satisfying than adding it. The clearest solution appeared only after I stopped trying to make the first version look clever.'],
            ['jivan', 4, 'I called an old friend after months of exchanging only memes. We spoke for an hour about work, family, and everything we had edited out of quick messages. I should make real calls more often.'],
            ['jivan', 8, 'A bug kept me stuck until I explained it aloud to someone who does not code. Halfway through the explanation, the assumption I had missed became obvious. Clear language is an underrated debugging tool.'],
            ['jivan', 13, 'Today’s win was small: I asked for help before frustration became exhaustion. The problem took ten minutes with another person and had already taken two hours alone.'],
            ['jivan', 18, 'I am trying to build things that make people feel understood rather than measured. Metrics matter, but they should describe human behavior—not replace curiosity about the humans behind them.'],
            ['jivan', 25, 'Finished a difficult week with tea on the terrace and no plan for the next hour. Ambition is important to me, but I do not want to become someone who cannot recognize when life is already happening.'],
        ];

        $embeddingClient = DB::getDriverName() === 'pgsql'
            ? app(EmbeddingClient::class)
            : null;
        $authenticityScorer = app(AuthenticityScorer::class);
        $createdPosts = collect();

        foreach ($posts as [$username, $daysAgo, $body]) {
            $embedding = $embeddingClient?->embed($body);
            $createdAt = now()->subDays($daysAgo)->subMinutes(($daysAgo * 17) % 60);
            $post = new Post;
            $post->forceFill([
                'user_id' => $users[$username]->id,
                'body' => $body,
                'image_url' => null,
                'authenticity_score' => $authenticityScorer->score($body),
                'embedding' => $embedding?->vector,
                'embedding_model' => $embedding?->model,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ])->save();
            $createdPosts->push($post);
        }

        $jivan = $users['jivan'];
        $relationshipPosts = $createdPosts
            ->whereIn('user_id', [$users['maya']->id, $users['arjun']->id, $users['kabir']->id])
            ->values();

        $relationshipPosts->take(14)->each(
            fn (Post $post) => $this->createInteraction($jivan, $post, InteractionType::View, 1)
        );
        $relationshipPosts->take(8)->each(
            fn (Post $post) => $this->createInteraction($jivan, $post, InteractionType::Reply, 2)
        );
        $relationshipPosts->take(5)->each(
            fn (Post $post) => $this->createInteraction($jivan, $post, InteractionType::Reaction, 3)
        );
    }

    private function createInteraction(
        User $user,
        Post $post,
        InteractionType $type,
        int $hoursAgo,
    ): void {
        $createdAt = now()->subHours($hoursAgo)->subMinutes($post->id % 30);
        $interaction = new Interaction;
        $interaction->forceFill([
            'user_id' => $user->id,
            'post_id' => $post->id,
            'type' => $type,
            'created_at' => $createdAt,
            'updated_at' => $createdAt,
        ])->save();
    }
}
