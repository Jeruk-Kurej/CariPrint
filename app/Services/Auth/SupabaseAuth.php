<?php

namespace App\Services\Auth;

use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;

/**
 * Google sign-in through Supabase Auth with the PKCE flow, done on the server. The browser is sent to
 * Supabase, which sends it to Google and back with a one-time code. Laravel trades that code, plus the
 * verifier it kept in the session, for the signed-in Supabase user.
 */
class SupabaseAuth
{
    /**
     * The Supabase address that starts a Google sign-in and returns to `$returnTo` with a code.
     */
    public function googleSignInUrl(string $returnTo, string $verifier): string
    {
        return $this->url('/auth/v1/authorize?'.http_build_query([
            'provider' => 'google',
            'redirect_to' => $returnTo,
            'code_challenge' => $this->challengeFor($verifier),
            'code_challenge_method' => 's256',
        ]));
    }

    /**
     * @return array{email?: string|null, user_metadata?: array<string, mixed>}
     *
     * @throws RequestException
     */
    public function userForCode(string $code, string $verifier): array
    {
        $response = Http::withHeaders(['apikey' => config('services.supabase.publishable_key')])
            ->timeout(10)
            ->post($this->url('/auth/v1/token?grant_type=pkce'), [
                'auth_code' => $code,
                'code_verifier' => $verifier,
            ])
            ->throw();

        return $response->json('user') ?? [];
    }

    private function challengeFor(string $verifier): string
    {
        return rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=');
    }

    private function url(string $path): string
    {
        return rtrim((string) config('services.supabase.url'), '/').$path;
    }
}
