<?php

namespace App\Services\Location;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

/**
 * Road distance from one point to many, from the free OSRM routing server (OpenStreetMap data, no key or billing).
 * The coordinates go out in this one request only; they are never stored or logged, not even when the request fails.
 */
class RoadDistances
{
    /**
     * Kilometres by road to each destination, in the same order; null for one the server could not route.
     * Returns null when road distance is off, the server is slow or down, or the answer is malformed.
     *
     * @param  list<array{0: float, 1: float}>  $destinations  [latitude, longitude] pairs
     * @return list<float|null>|null
     */
    public function fromPoint(float $latitude, float $longitude, array $destinations): ?array
    {
        if (! config('cariprint.distance.road.enabled') || $destinations === []) {
            return null;
        }

        $points = collect([[$latitude, $longitude], ...$destinations])
            ->map(fn (array $point) => sprintf('%.6F,%.6F', $point[1], $point[0]))
            ->implode(';');

        try {
            $response = Http::timeout(config('cariprint.distance.road.timeout_seconds'))
                ->get(rtrim(config('cariprint.distance.road.url'), '/')."/table/v1/driving/{$points}", [
                    'sources' => 0,
                    'annotations' => 'distance',
                ]);
        } catch (ConnectionException) {
            return null;
        }

        $meters = $response->json('distances.0');

        if (! $response->successful() || $response->json('code') !== 'Ok' || ! is_array($meters) || count($meters) !== count($destinations) + 1) {
            return null;
        }

        return array_map(
            fn ($value) => is_numeric($value) ? round($value / 1000, 2) : null,
            array_slice(array_values($meters), 1),
        );
    }
}
