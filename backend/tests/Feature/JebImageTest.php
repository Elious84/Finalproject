<?php

namespace Tests\Feature;

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\DatabaseTestCase;

class JebImageTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['services.jeb.group_token' => 'test-group']);
        Storage::fake('public');
    }

    public static function images(): iterable
    {
        yield 'founder' => ['founders/7/2', 'startups/7/founders/2', 'image/png', 'founders/7_2.png'];
        yield 'investor' => ['investors/2', 'investors/2', 'image/jpeg', 'investors/2.jpg'];
        yield 'news' => ['news/2', 'news/2', 'image/webp', 'news/2.webp'];
        yield 'event' => ['events/2', 'events/2', 'image/gif', 'events/2.gif'];
        yield 'user' => ['users/2', 'users/2', 'image/png', 'users/2.png'];
    }

    #[DataProvider('images')]
    public function test_public_preview_and_admin_import_preserve_the_bytes(
        string $route,
        string $resource,
        string $mime,
        string $filename,
    ): void {
        $bytes = "\x00binary\xff";
        $url = "https://api.jeb-incubator.com/{$resource}/image";
        Http::fake([$url => Http::response($bytes, 200, ['Content-Type' => $mime])]);

        $this->get("/api/jeb/images/{$route}")
            ->assertOk()
            ->assertHeader('Content-Type', $mime)
            ->assertHeader('Content-Length', (string) strlen($bytes))
            ->assertContent($bytes);
        Storage::disk('public')->assertMissing($filename);

        Sanctum::actingAs($this->user('admin'));
        $this->postJson("/api/jeb/images/download/{$route}")
            ->assertOk()
            ->assertJsonPath('filename', $filename)
            ->assertJsonPath('size', strlen($bytes));
        $this->assertSame($bytes, Storage::disk('public')->get($filename));
        Http::assertSent(fn (Request $request) => $request->method() === 'GET'
            && $request->url() === $url
            && $request->hasHeader('X-Group-Authorization', 'test-group'));
    }

    #[DataProvider('images')]
    public function test_missing_upstream_image_is_not_saved(
        string $route,
        string $resource,
        string $mime,
        string $filename,
    ): void {
        Http::fake(["https://api.jeb-incubator.com/{$resource}/image" => Http::response('', 404)]);

        $this->get("/api/jeb/images/{$route}", ['Accept' => $mime])
            ->assertNotFound()
            ->assertHeader('Content-Type', 'application/json');
        Sanctum::actingAs($this->user('admin'));
        $this->postJson("/api/jeb/images/download/{$route}")->assertNotFound();
        Storage::disk('public')->assertMissing($filename);
    }

    public function test_missing_api_configuration_fails_without_contacting_jeb(): void
    {
        config(['services.jeb.group_token' => null]);
        Http::fake();

        $this->getJson('/api/jeb/images/users/2')
            ->assertInternalServerError()
            ->assertExactJson(['error' => 'Internal server error']);
        Http::assertNothingSent();
    }
}
