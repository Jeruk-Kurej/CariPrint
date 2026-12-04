<?php

namespace App\Services\Location;

use App\Models\Shop;
use Illuminate\Support\Collection;

/**
 * Distance from the user to every shop. The nearest shops (by straight line) get their road distance; the rest,
 * and every shop when the routing server is unavailable, keep the straight-line distance and are marked as such.
 */
class ShopDistances
{
    public function __construct(
        private readonly DistanceService $straightLine,
        private readonly RoadDistances $road,
    ) {}

    /**
     * @param  Collection<int, Shop>  $shops
     * @return array<int, array{km: float, byRoad: bool}> keyed by shop id
     */
    public function measure(float $latitude, float $longitude, Collection $shops): array
    {
        $distances = $shops->mapWithKeys(fn (Shop $shop) => [$shop->id => [
            'km' => round($this->straightLine->kilometers($latitude, $longitude, $shop->latitude, $shop->longitude), 2),
            'byRoad' => false,
        ]])->all();

        $nearest = $shops->sortBy(fn (Shop $shop) => $distances[$shop->id]['km'])
            ->take((int) config('cariprint.distance.road.nearest'))
            ->values();

        $roadKm = $this->road->fromPoint(
            $latitude,
            $longitude,
            array_values($nearest->map(fn (Shop $shop) => [$shop->latitude, $shop->longitude])->all()),
        ) ?? [];

        foreach ($roadKm as $index => $km) {
            if ($km !== null) {
                $distances[$nearest[$index]->id] = ['km' => $km, 'byRoad' => true];
            }
        }

        return $distances;
    }
}
