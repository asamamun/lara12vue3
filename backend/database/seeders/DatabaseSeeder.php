<?php

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // ── Fixed accounts ──────────────────────────────────────────────
        $admin = User::factory()->admin()->create([
            'name'  => 'Admin User',
            'email' => 'admin@example.com',
        ]);

        $manager = User::factory()->manager()->create([
            'name'  => 'Manager User',
            'email' => 'manager@example.com',
        ]);

        $regular = User::factory()->create([
            'name'  => 'Test User',
            'email' => 'user@example.com',
        ]);

        // ── 7 extra random users ─────────────────────────────────────────
        $randomUsers = User::factory()->count(7)->create();

        $allUsers = collect([$admin, $manager, $regular])->merge($randomUsers);

        // ── 20 posts spread across all users, each with 1–5 comments ────
        $allUsers->each(function (User $user) use ($allUsers) {
            Post::factory()
                ->count(rand(1, 4))
                ->create(['user_id' => $user->id])
                ->each(function (Post $post) use ($allUsers) {
                    Comment::factory()
                        ->count(rand(1, 5))
                        ->create([
                            'post_id' => $post->id,
                            'user_id' => $allUsers->random()->id,
                        ]);
                });
        });
    }
}
