<?php

namespace Tests\Feature;

use App\Models\JebEvent;
use App\Models\JebNews;
use App\Models\JebStartup;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use Tests\DatabaseTestCase;

#[Group('security')]
class WriteAuthorizationTest extends DatabaseTestCase
{
    private const PUBLIC_WRITES = [
        'POST login', 'POST register', 'POST email/resend-verification',
        'POST forgot-password', 'POST reset-password', 'POST contact',
    ];

    private const MEMBER_WRITES = [
        'POST logout', 'PUT user/profile', 'POST user/avatar', 'DELETE user/avatar',
        'PUT user/password', 'POST email/verification-notification', 'POST email/verify',
        'POST jeb/direct-messages', 'POST jeb/direct-messages/{directMessageId}/messages',
        'POST jeb/direct-messages/{directMessageId}/read',
    ];

    private const OWNER_WRITES = [
        'POST jeb/startups' => ['name' => 'New', 'email' => 'new@example.com', 'sector' => 'Tech', 'maturity' => 'Seed'],
        'PUT jeb/startups/{startupId}' => ['name' => 'Updated'],
    ];

    // Image downloads write to the server's public disk. Treat them as admin imports.
    private const ADMIN_WRITES = [
        'DELETE jeb/startups/{startupId}' => [],
        'POST jeb/news' => ['title' => 'New'],
        'POST jeb/news/{newsId}' => ['title' => 'Updated'],
        'DELETE jeb/news/{newsId}' => [],
        'POST jeb/events' => ['name' => 'New'],
        'POST jeb/events/{eventId}' => ['name' => 'Updated'],
        'DELETE jeb/events/{eventId}' => [],
        'POST jeb/users/{userId}' => ['name' => 'Updated'],
        'POST jeb/images/download/founders/{startupId}/{founderId}' => [],
        'POST jeb/images/download/investors/{investorId}' => [],
        'POST jeb/images/download/news/{newsId}' => [],
        'POST jeb/images/download/events/{eventId}' => [],
        'POST jeb/images/download/users/{userId}' => [],
    ];

    public function test_every_api_write_has_an_explicit_access_requirement(): void
    {
        $registered = [];
        foreach (Route::getRoutes() as $route) {
            if (str_starts_with($route->uri(), 'api/')) {
                foreach (array_intersect($route->methods(), ['POST', 'PUT', 'PATCH', 'DELETE']) as $method) {
                    $registered[] = $method.' '.substr($route->uri(), 4);
                }
            }
        }

        $this->assertEqualsCanonicalizing([
            ...self::PUBLIC_WRITES, ...self::MEMBER_WRITES,
            ...array_keys(self::OWNER_WRITES), ...array_keys(self::ADMIN_WRITES),
        ], $registered);
    }

    public static function memberWrites(): iterable
    {
        foreach (self::MEMBER_WRITES as $route) {
            yield $route => [$route];
        }
    }

    #[DataProvider('memberWrites')]
    public function test_member_writes_require_a_token(string $route): void
    {
        [$method, $path] = explode(' ', $route);
        $this->json($method, '/api/'.str_replace('{directMessageId}', '1', $path))->assertUnauthorized();
    }

    public static function allowedWrites(): iterable
    {
        foreach (array_keys(self::OWNER_WRITES + self::ADMIN_WRITES) as $route) {
            $status = in_array($route, ['POST jeb/startups', 'POST jeb/news', 'POST jeb/events'], true) ? 201 : 200;
            yield "admin $route" => [$route, 'admin', $status];
            if (isset(self::OWNER_WRITES[$route])) {
                yield "founder (owner) $route" => [$route, 'owner', $status];
            }
        }
    }

    public static function deniedWrites(): iterable
    {
        foreach (array_keys(self::OWNER_WRITES + self::ADMIN_WRITES) as $route) {
            yield "guest $route" => [$route, 'guest', 401];
            if (isset(self::OWNER_WRITES[$route])) {
                yield "investor $route" => [$route, 'investor', 403];
            } else {
                yield "founder $route" => [$route, 'owner', 403];
            }
        }

        yield 'other founder PUT jeb/startups' => ['PUT jeb/startups/{startupId}', 'founder', 403];
    }

    #[DataProvider('allowedWrites')]
    public function test_authorized_content_write(string $route, string $actor, int $status): void
    {
        $this->checkWrite($route, $actor, $status);
    }

    #[DataProvider('deniedWrites')]
    public function test_unauthorized_content_write_is_rejected(string $route, string $actor, int $status): void
    {
        $this->checkWrite($route, $actor, $status);
    }

    private function checkWrite(string $route, string $actor, int $status): void
    {
        $owner = $this->user('founder');
        if ($actor !== 'guest') {
            $user = $actor === 'owner' ? $owner : $this->user($actor);
            $this->withToken($user->createToken('write-test')->plainTextToken);
        }

        [$method, $path] = explode(' ', $route);
        $body = (self::OWNER_WRITES + self::ADMIN_WRITES)[$route];
        if ($route === 'POST jeb/startups') {
            $body['user_id'] = $owner->id;
        }

        // Use valid targets so rejection cannot be confused with a missing record.
        $id = $owner->jeb_id;
        $table = 'jeb_'.explode('/', $path)[1];
        if ($table === 'jeb_startups') {
            JebStartup::create(['jeb_id' => $id, 'name' => 'Original', 'founders_data' => [['id' => $owner->id]]]);
        } elseif ($table === 'jeb_news') {
            JebNews::create(['jeb_id' => $id, 'title' => 'Original']);
        } elseif ($table === 'jeb_events') {
            JebEvent::create(['jeb_id' => $id, 'name' => 'Original']);
        } elseif ($table === 'jeb_images') {
            Storage::fake('public');
            config(['services.jeb.group_token' => 'test-only']);
            Http::fake(['api.jeb-incubator.com/*' => Http::response('fixture', 200, ['Content-Type' => 'image/png'])]);
        }

        $url = '/api/'.preg_replace('/\{\w+\}/', (string) $id, $path);
        $response = $this->json($method, $url, $body)->assertStatus($status);

        if ($table === 'jeb_images') {
            if ($status === 200) {
                Storage::disk('public')->assertExists($response->json('filename'));
            } else {
                Http::assertNothingSent();
                $this->assertSame([], Storage::disk('public')->allFiles());
            }

            return;
        }

        $target = ['jeb_id' => $id];
        if ($status === 201) {
            if ($table === 'jeb_startups') {
                $response->assertJsonPath('data.founders.0.id', $owner->id);
                unset($body['user_id']);
            }
            $this->assertDatabaseHas($table, ['jeb_id' => $response->json('data.jeb_id')] + $body);
        } elseif ($status === 200 && $method === 'DELETE') {
            $this->assertDatabaseMissing($table, $target);
        } elseif ($status === 200) {
            $this->assertDatabaseHas($table, $target + $body);
        } else {
            $field = $table === 'jeb_news' ? 'title' : 'name';
            $this->assertDatabaseHas($table, $target + [$field => $table === 'jeb_users' ? $owner->name : 'Original']);
            $this->assertDatabaseMissing($table, [$field => 'New']);
        }
    }
}
