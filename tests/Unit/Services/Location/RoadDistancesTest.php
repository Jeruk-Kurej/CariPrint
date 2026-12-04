<?php

use App\Services\Location\RoadDistances;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    config(['cariprint.distance.road.enabled' => true, 'cariprint.distance.road.url' => 'https://osrm.test']);
});

test('road distances come back in kilometres, in destination order', function () {
    Http::fake(['osrm.test/*' => Http::response(['code' => 'Ok', 'distances' => [[0, 2424.8, 1541.5]]])]);

    $km = (new RoadDistances)->fromPoint(-7.2850, 112.6370, [[-7.2880, 112.6420], [-7.2800, 112.6300]]);

    expect($km)->toBe([2.42, 1.54]);
    Http::assertSent(fn (Request $request) => str_contains(
        $request->url(),
        '/table/v1/driving/112.637000,-7.285000;112.642000,-7.288000;112.630000,-7.280000',
    ));
});

test('a destination the server cannot route has no road distance', function () {
    Http::fake(['osrm.test/*' => Http::response(['code' => 'Ok', 'distances' => [[0, null, 900]]])]);

    expect((new RoadDistances)->fromPoint(-7.28, 112.63, [[-7.29, 112.64], [-7.27, 112.62]]))->toBe([null, 0.9]);
});

test('there is no road distance when the server fails or answers badly', function (Closure $fake) {
    Http::fake(['osrm.test/*' => $fake]);

    expect((new RoadDistances)->fromPoint(-7.28, 112.63, [[-7.29, 112.64]]))->toBeNull();
})->with([
    'server error' => fn () => fn () => Http::response('', 503),
    'not ok' => fn () => fn () => Http::response(['code' => 'InvalidQuery']),
    'wrong size' => fn () => fn () => Http::response(['code' => 'Ok', 'distances' => [[0]]]),
    'unreachable' => fn () => fn () => throw new ConnectionException('timeout'),
]);

test('no request is sent when road distance is turned off', function () {
    config(['cariprint.distance.road.enabled' => false]);
    Http::fake();

    expect((new RoadDistances)->fromPoint(-7.28, 112.63, [[-7.29, 112.64]]))->toBeNull();
    Http::assertNothingSent();
});
