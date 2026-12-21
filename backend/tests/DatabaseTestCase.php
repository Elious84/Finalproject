<?php

namespace Tests;

use App\Models\JebUser;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use RuntimeException;

abstract class DatabaseTestCase extends TestCase
{
    // Docker loads jeb_schema.sql and then the migrations once per test run.
    use DatabaseTransactions;

    protected function setUpTraits()
    {
        $db = config('database.connections.pgsql');
        if (!app()->environment('testing') || config('database.default') !== 'pgsql'
            || $db['database'] !== 'jeb_test' || !empty($db['url'])
            || !in_array($db['host'], ['db-test', 'localhost', '127.0.0.1'], true)) {
            throw new RuntimeException('Run ./scripts/test against the isolated jeb_test database.');
        }

        return parent::setUpTraits();
    }

    protected function user(string $role = 'founder', array $attributes = []): JebUser
    {
        $id = JebUser::max('jeb_id') + 1;

        return JebUser::create(array_replace([
            'jeb_id' => $id,
            'email' => "user{$id}@example.test",
            'name' => "User {$id}",
            'role' => $role,
            'password' => 'test-password',
            'email_verified_at' => now(),
            'founder_id' => $role === 'founder' ? $id : null,
            'investor_id' => $role === 'investor' ? $id : null,
        ], $attributes));
    }
}
