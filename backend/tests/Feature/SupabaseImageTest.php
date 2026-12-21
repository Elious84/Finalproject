<?php

namespace Tests\Feature;

use App\Services\SupabaseImageService;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\DatabaseTestCase;

class SupabaseImageTest extends DatabaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        config([
            'services.supabase.url' => 'https://storage.example.test',
            'services.supabase.anon_key' => 'test-key',
            'services.supabase.storage_bucket' => 'images',
        ]);
    }

    public function test_only_successful_uploads_update_the_corresponding_records(): void
    {
        $records = ['investors' => 'name', 'events' => 'name', 'news' => 'title', 'users' => 'name'];
        foreach ($records as $folder => $field) {
            DB::table("jeb_{$folder}")->insert(['jeb_id' => 7, $field => 'Fixture']);
            Storage::disk('public')->put("{$folder}/7.png", 'fixture');
        }
        Storage::disk('public')->put('founders/7_2.png', 'fixture');
        Http::fake([
            '*/users/7.png' => Http::response('Unavailable', 503),
            '*' => Http::response([], 200),
        ]);

        $results = app(SupabaseImageService::class)->uploadAllImages();
        Http::assertSentCount(5);
        $prefix = 'https://storage.example.test/storage/v1/object/public/images/';
        foreach (['investors', 'events', 'news'] as $folder) {
            $this->assertSame(1, $results[$folder]['success']);
            $this->assertDatabaseHas("jeb_{$folder}", [
                'jeb_id' => 7, 'has_image' => true, 'image_path' => $prefix."{$folder}/7.png",
            ]);
        }
        $this->assertDatabaseHas('jeb_founder_images', [
            'startup_id' => 7, 'founder_id' => 2, 'image_path' => $prefix.'founders/7_2.png',
        ]);
        $this->assertSame(1, $results['users']['failed']);
        $this->assertDatabaseHas('jeb_users', ['jeb_id' => 7, 'has_image' => false, 'image_path' => null]);
    }

    public function test_an_unconfigured_storage_service_does_not_attempt_an_upload(): void
    {
        config(['services.supabase.anon_key' => null]);
        Http::fake();

        $result = app(SupabaseImageService::class)->uploadImage('7.png', 'users/7.png');
        $this->assertFalse($result['success']);
        Http::assertNothingSent();
    }

    public function test_png_bytes_are_sent_unchanged_to_the_bucket(): void
    {
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
        Storage::disk('public')->put('7.png', $png);
        Http::fake(['https://storage.example.test/*' => Http::response([], 200)]);

        $result = app(SupabaseImageService::class)->uploadImage('7.png', 'users/7.png');
        $this->assertTrue($result['success'], $result['error'] ?? '');
        Http::assertSent(fn (Request $request) => $request->method() === 'PUT'
            && $request->url() === 'https://storage.example.test/storage/v1/object/images/users/7.png'
            && $request->hasHeader('Content-Type', 'image/png')
            && $request->body() === $png);
    }
}
