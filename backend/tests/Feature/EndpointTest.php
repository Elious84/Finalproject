<?php

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use Tests\DatabaseTestCase;

#[Group('endpoints')]
class EndpointTest extends DatabaseTestCase
{
    // Each row uses the same HTTP harness, with its own route and response contract.
    public static function cases(): iterable
    {
        yield 'GET /up | 200 | Laravel health check' => ['GET', '/up', 200, []];
        foreach (['startups', 'news', 'events', 'investors', 'partners', 'users'] as $resource) {
            $url = '/api/jeb/'.$resource;
            $empty = $resource === 'startups' ? ['data' => []] : [];
            yield "GET $url | 200 | Empty collection" => ['GET', $url, 200, [], $empty];
        }
        foreach (['user', 'jeb/direct-messages', 'jeb/direct-messages/1/messages'] as $path) {
            yield "GET /api/$path | 401 | Missing token" => ['GET', "/api/$path", 401, [], ['message']];
        }
        foreach (['login', 'forgot-password', 'email/resend-verification', 'reset-password', 'contact'] as $path) {
            yield "POST /api/$path | 422 | Missing email" => ['POST', "/api/$path", 422, [], ['errors.email']];
        }
        foreach (['name', 'email', 'sector', 'maturity'] as $field) {
            yield "POST /api/jeb/startups | 422 | Missing $field" => [
                'POST', '/api/jeb/startups', 422, ['name' => 'Nova', 'email' => 'nova@example.test',
                    'sector' => 'EdTech', 'maturity' => 'MVP'], ["errors.$field"], $field,
            ];
        }
        yield 'GET /api/unknown | 404 | Unknown endpoint' => ['GET', '/api/unknown', 404, [], ['message']];
    }

    #[DataProvider('cases')]
    public function test_http_contract(string $method, string $url, int $status, array $body,
        array $expected = [], ?string $omit = null): void
    {
        if ($omit !== null) {
            $founder = $this->user();
            $this->withToken($founder->createToken('demo')->plainTextToken);
            $body['user_id'] = $founder->id;
            unset($body[$omit]);
        }

        $response = $this->json($method, $url, $body)->assertStatus($status);
        if ($url === '/up') {
            $response->assertSee('Application up');
        } elseif ($status === 200) {
            $response->assertExactJson($expected);
        } else {
            foreach ($expected as $path) {
                $this->assertNotEmpty($response->json($path));
            }
        }
        if ($omit !== null) {
            $this->assertDatabaseCount('jeb_startups', 0);
        }
    }
}
