<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CorsMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->isMethod('OPTIONS')) {
            return response('', 204)->withHeaders($this->headers());
        }

        $response = $next($request);

        foreach ($this->headers() as $key => $value) {
            $response->headers->set($key, $value);
        }

        return $response;
    }

    private function headers(): array
    {
        return [
            'Access-Control-Allow-Origin' => $this->allowedOrigin(),
            'Access-Control-Allow-Methods' => 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
            'Access-Control-Allow-Headers' => 'Content-Type, X-Requested-With, Authorization, Accept',
        ];
    }

    private function allowedOrigin(): string
    {
        $origin = request()->headers->get('Origin', 'http://localhost:5173');
        $allowedOrigins = array_filter(array_map('trim', explode(',', env(
            'FRONTEND_URLS',
            'http://localhost:5173,http://127.0.0.1:5173'
        ))));

        return in_array($origin, $allowedOrigins, true) ? $origin : $allowedOrigins[0];
    }
}
