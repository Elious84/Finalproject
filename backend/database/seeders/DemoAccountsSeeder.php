<?php

namespace Database\Seeders;

use App\Models\JebUser;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use RuntimeException;

class DemoAccountsSeeder extends Seeder
{
    public function run(): void
    {
        $db = config('database.connections.pgsql');
        if (!app()->environment('local') || config('database.default') !== 'pgsql'
            || $db['host'] !== 'db' || $db['database'] !== 'jeb' || !empty($db['url'])) {
            throw new RuntimeException('Demo accounts are only available on local Docker Compose.');
        }

        foreach (['founder' => 'Lina', 'investor' => 'Marc', 'admin' => 'Sofia'] as $role => $name) {
            $email = "{$role}@example.com";
            if (JebUser::where('email', $email)->exists()) {
                $this->command->warn("Compte existant inchangé : {$email}");
                continue;
            }

            $password = Str::random(16);
            JebUser::create([
                'jeb_id' => JebUser::max('jeb_id') + 1,
                'name' => $name,
                'role' => $role,
                'email' => $email,
                'password' => $password,
                'email_verified_at' => now(),
                'founder_id' => $role === 'founder' ? JebUser::max('founder_id') + 1 : null,
                'investor_id' => $role === 'investor' ? JebUser::max('investor_id') + 1 : null,
            ]);
            $this->command->line("{$email}    {$password}");
        }
    }
}
