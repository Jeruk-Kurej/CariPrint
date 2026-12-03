<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\Auth\GoogleLogin;
use App\Services\Auth\GoogleLoginRejected;
use App\Services\Auth\GoogleProfile;
use App\Services\Auth\SupabaseAuth;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Throwable;

/**
 * Google sign-in through Supabase Auth. The PKCE verifier stays in the session, so only the browser that
 * started the sign-in can finish it.
 */
class GoogleLoginController extends Controller
{
    private const VERIFIER_KEY = 'supabase_pkce_verifier';

    public function redirect(Request $request, SupabaseAuth $supabase): RedirectResponse
    {
        $verifier = Str::random(64);
        $request->session()->put(self::VERIFIER_KEY, $verifier);

        return redirect()->away($supabase->googleSignInUrl(route('google.callback'), $verifier));
    }

    public function callback(Request $request, SupabaseAuth $supabase, GoogleLogin $login): RedirectResponse
    {
        $verifier = $request->session()->pull(self::VERIFIER_KEY);

        if ($request->has('error')) {
            return $this->failed('Masuk dengan Google dibatalkan.');
        }

        if (! is_string($verifier) || ! $request->filled('code')) {
            return $this->failed('Sesi login sudah habis. Klik Masuk dengan Google sekali lagi.');
        }

        try {
            $profile = GoogleProfile::fromSupabaseUser($supabase->userForCode($request->string('code')->value(), $verifier));
            $user = $login->resolve($profile);
        } catch (GoogleLoginRejected $exception) {
            return $this->failed($exception->getMessage());
        } catch (Throwable $exception) {
            report($exception);

            return $this->failed('Gagal masuk dengan Google. Coba beberapa menit lagi.');
        }

        Auth::login($user, remember: true);
        $request->session()->regenerate();

        return redirect()->intended(route('home'));
    }

    private function failed(string $message): RedirectResponse
    {
        return to_route('login')->withErrors(['google' => $message]);
    }
}
