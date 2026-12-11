<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CacheControlMiddleware
{
    public function handle(Request $request, Closure $next, string $ttl = '300'): Response
    {
        $response = $next($request);

        if ($request->isMethod('GET')) {
            $ttlSeconds = (int) $ttl;

            $response->headers->set('Cache-Control', "public, max-age={$ttlSeconds}");
            $response->headers->set('Expires', gmdate('D, d M Y H:i:s', time() + $ttlSeconds) . ' GMT');

            $etag = md5($response->getContent());
            $response->headers->set('ETag', '"' . $etag . '"');

            $clientEtag = $request->header('If-None-Match');
            if ($clientEtag && $clientEtag === '"' . $etag . '"') {
                return response('', 304);
            }

            $response->headers->set('X-Cache-TTL', $ttlSeconds);
            $response->headers->set('X-Cache-Generated', gmdate('D, d M Y H:i:s') . ' GMT');
        }

        return $response;
    }
}
