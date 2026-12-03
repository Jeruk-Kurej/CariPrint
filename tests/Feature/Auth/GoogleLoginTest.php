<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Http;
use Illuminate\Testing\TestResponse;

beforeEach(function () {
    config([
        'services.supabase.url' => 'https://project.supabase.co',
        'services.supabase.publishable_key' => 'sb_publishable_test',
    ]);
});

/**
 * Supabase answers the code exchange with this Google user.
 *
 * @param  array<string, mixed>  $metadata
 */
function fakeGoogle(array $metadata = []): void
{
    Http::fake(['project.supabase.co/auth/v1/token*' => Http::response([
        'access_token' => 'token',
        'user' => [
            'email' => 'siti@gmail.com',
            'user_metadata' => [
                'provider_id' => 'google-123',
                'full_name' => 'Siti Aminah',
                'email_verified' => true,
                ...$metadata,
            ],
        ],
    ])]);
}

/**
 * Returns from Supabase with a code, in a session that started the sign-in.
 */
function finishGoogleSignIn(string $query = 'code=one-time-code'): TestResponse
{
    return test()->withSession(['supabase_pkce_verifier' => 'verifier'])->get('/masuk/google/callback?'.$query);
}

test('the login page offers Google sign-in', function () {
    $this->get('/login')->assertOk();
});

test('the Google button sends the visitor to Supabase Auth with a PKCE challenge', function () {
    $response = $this->get('/masuk/google');

    $location = $response->headers->get('Location');
    expect($location)->toStartWith('https://project.supabase.co/auth/v1/authorize?')
        ->toContain('provider=google')
        ->toContain('code_challenge_method=s256')
        ->toContain(urlencode(route('google.callback')));
    $response->assertSessionHas('supabase_pkce_verifier');
});

test('the code is traded at Supabase together with the verifier from the session', function () {
    fakeGoogle();

    finishGoogleSignIn();

    Http::assertSent(fn (HttpRequest $request) => str_contains($request->url(), 'grant_type=pkce')
        && $request['auth_code'] === 'one-time-code'
        && $request['code_verifier'] === 'verifier'
        && $request->header('apikey')[0] === 'sb_publishable_test');
});

test('a new Google visitor becomes a plain user and is signed in', function () {
    fakeGoogle();

    finishGoogleSignIn()->assertRedirect(route('home'));

    $user = User::where('email', 'siti@gmail.com')->sole();

    expect($user->role)->toBe(UserRole::User)
        ->and($user->google_id)->toBe('google-123')
        ->and($user->name)->toBe('Siti Aminah')
        ->and($user->email_verified_at)->not->toBeNull();
    $this->assertAuthenticatedAs($user);
});

test('a returning Google visitor reuses the same account', function () {
    fakeGoogle();

    finishGoogleSignIn();
    auth()->logout();
    finishGoogleSignIn();

    expect(User::where('email', 'siti@gmail.com')->count())->toBe(1);
});

test('signing in with Google goes back to the page the visitor wanted', function () {
    fakeGoogle();

    $this->get('/usul-tempat')->assertOk();
    finishGoogleSignIn()->assertRedirect('/usul-tempat');
});

test('an existing account with the same email is linked, and an admin stays an admin', function () {
    $admin = User::factory()->admin()->create(['email' => 'siti@gmail.com']);
    fakeGoogle();

    finishGoogleSignIn();

    expect($admin->refresh()->google_id)->toBe('google-123')
        ->and($admin->role)->toBe(UserRole::Admin)
        ->and(User::count())->toBe(1);
    $this->assertAuthenticatedAs($admin);
});

test('an account made by the create-admin command takes the Google name, but a chosen name is kept', function (string $genericName) {
    $generic = User::factory()->admin()->create(['email' => 'siti@gmail.com', 'name' => $genericName]);
    fakeGoogle(['full_name' => 'Siti Aminah']);
    finishGoogleSignIn();
    expect($generic->refresh()->name)->toBe('Siti Aminah');

    auth()->logout();
    $generic->forceFill(['google_id' => null, 'name' => 'Nama Pilihan Sendiri'])->save();
    finishGoogleSignIn();
    expect($generic->refresh()->name)->toBe('Nama Pilihan Sendiri');
})->with(['the current default' => ['Admin'], 'the earlier default' => ['Admin CariPrint']]);

test('an email tied to a different Google account is refused', function () {
    User::factory()->create(['email' => 'siti@gmail.com', 'google_id' => 'google-OTHER']);
    fakeGoogle();

    finishGoogleSignIn()->assertRedirect('/login')->assertSessionHasErrors('google');
    $this->assertGuest();
});

test('a Google email that is not verified is refused', function () {
    fakeGoogle(['email_verified' => false]);

    finishGoogleSignIn()->assertRedirect('/login')->assertSessionHasErrors('google');

    expect(User::count())->toBe(0);
    $this->assertGuest();
});

test('a declined Google sign-in says so and is not treated as an error', function () {
    Exceptions::fake();

    finishGoogleSignIn('error=access_denied')
        ->assertRedirect('/login')
        ->assertSessionHasErrors(['google' => 'Masuk dengan Google dibatalkan.']);

    Exceptions::assertNothingReported();
    $this->assertGuest();
});

test('a return without the session that started the sign-in asks the visitor to try again', function () {
    $this->get('/masuk/google/callback?code=one-time-code')
        ->assertRedirect('/login')
        ->assertSessionHasErrors(['google' => 'Sesi login sudah habis. Klik Masuk dengan Google sekali lagi.']);
    $this->assertGuest();
});

test('an unexpected Google failure is logged so the cause can be found, and the visitor sees a plain message', function () {
    Exceptions::fake();
    Http::fake(['project.supabase.co/*' => Http::response(['error' => 'invalid_grant'], 400)]);

    finishGoogleSignIn()
        ->assertRedirect('/login')
        ->assertSessionHasErrors(['google' => 'Gagal masuk dengan Google. Coba beberapa menit lagi.']);

    Exceptions::assertReported(fn (RequestException $exception) => $exception->response->status() === 400);
    $this->assertGuest();
});

test('public registration with a password stays closed', function () {
    $this->post('/register', ['name' => 'X', 'email' => 'x@example.com', 'password' => 'password-123', 'password_confirmation' => 'password-123'])
        ->assertNotFound();
});
