<?php

use App\Models\Shop;
use App\Services\Location\DistanceService;
use App\Services\Location\RoadDistances;
use App\Services\Location\ShopDistances;
use Illuminate\Support\Facades\Http;

function shopAt(int $id, float $latitude, float $longitude): Shop
{
    return (new Shop)->forceFill(['id' => $id, 'latitude' => $latitude, 'longitude' => $longitude]);
}

beforeEach(function () {
    config([
        'cariprint.distance.road.enabled' => true,
        'cariprint.distance.road.url' => 'https://osrm.test',
        'cariprint.distance.road.nearest' => 1,
    ]);
});

test('the nearest shops get road distance and the rest keep the straight line', function () {
    Http::fake(['osrm.test/*' => Http::response(['code' => 'Ok', 'distances' => [[0, 1800]]])]);
    $far = shopAt(1, -7.2700, 112.6600);
    $near = shopAt(2, -7.2860, 112.6380);

    $distances = (new ShopDistances(new DistanceService, new RoadDistances))->measure(-7.2850, 112.6370, collect([$far, $near]));

    expect($distances[2])->toBe(['km' => 1.8, 'byRoad' => true])
        ->and($distances[1]['byRoad'])->toBeFalse()
        ->and($distances[1]['km'])->toBe(round((new DistanceService)->kilometers(-7.2850, 112.6370, -7.2700, 112.6600), 2));
});

test('every shop keeps the straight line when the routing server is down', function () {
    Http::fake(['osrm.test/*' => Http::response('', 503)]);

    $distances = (new ShopDistances(new DistanceService, new RoadDistances))->measure(-7.2850, 112.6370, collect([shopAt(1, -7.2860, 112.6380)]));

    expect($distances[1]['byRoad'])->toBeFalse()->and($distances[1]['km'])->toBeGreaterThan(0);
});
