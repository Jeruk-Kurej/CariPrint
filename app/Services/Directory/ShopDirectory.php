<?php

namespace App\Services\Directory;

use App\Models\PriceList;
use App\Models\Shop;
use App\Services\Location\ShopDistances;
use App\Services\Pricing\PrintPrices;
use App\Services\Shops\OpeningStatus;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * Builds the shop cards for the home page. Open status and distance are computed here, never by AI.
 */
class ShopDirectory
{
    public function __construct(
        private readonly OpeningStatus $openingStatus,
        private readonly ShopDistances $distances,
        private readonly PrintPrices $printPrices,
    ) {}

    /**
     * @return Collection<int, array<string, mixed>>
     */
    public function list(?float $latitude = null, ?float $longitude = null): Collection
    {
        $now = CarbonImmutable::now('Asia/Jakarta');

        $shops = Shop::published()->with('priceLists')->orderBy('name')->get();
        $distances = $latitude === null || $longitude === null ? [] : $this->distances->measure($latitude, $longitude, $shops);

        /** @var Collection<int, array<string, mixed>> $cards */
        $cards = $shops->map(function (Shop $shop) use ($now, $distances) {
            $printPrices = $this->printPrices->byChoice($shop);

            return [
                'id' => $shop->id,
                'slug' => $shop->slug,
                'name' => $shop->name,
                'address' => $shop->address,
                'latitude' => $shop->latitude,
                'longitude' => $shop->longitude,
                'whatsapp' => $shop->whatsapp,
                'openState' => $this->openingStatus->evaluate($shop->opening_hours, $now)->state->value,
                'distanceKm' => $distances[$shop->id]['km'] ?? null,
                'distanceByRoad' => $distances[$shop->id]['byRoad'] ?? false,
                'startingPrice' => $printPrices['any_any']['price'] ?? null,
                'printPrices' => $printPrices,
                'services' => $shop->services->map(fn ($service) => $service->name)->values(),
            ];
        });

        return $distances === []
            ? $cards
            : $cards->sortBy('distanceKm')->values();
    }

    private function localTime(?CarbonImmutable $time): ?string
    {
        $localized = $time?->locale('id');

        return $localized instanceof CarbonImmutable ? $localized->translatedFormat('l H:i') : null;
    }

    /**
     * Full detail for the shop page: hours, services, prices with their source, and when the data was last updated.
     *
     * @return array<string, mixed>
     */
    public function detail(Shop $shop): array
    {
        $now = CarbonImmutable::now('Asia/Jakarta');
        $status = $this->openingStatus->evaluate($shop->opening_hours, $now);
        $startingPrice = $this->printPrices->byChoice($shop)['any_any'] ?? null;

        return [
            'id' => $shop->id,
            'name' => $shop->name,
            'slug' => $shop->slug,
            'address' => $shop->address,
            'latitude' => $shop->latitude,
            'longitude' => $shop->longitude,
            'whatsapp' => $shop->whatsapp,
            'openState' => $status->state->value,
            'closesAt' => $status->closesAt?->format('H:i'),
            'opensAt' => $this->localTime($status->opensAt),
            'openingHours' => $shop->opening_hours,
            'services' => $shop->services->map(fn ($service) => $service->name)->values(),
            'startingPrice' => $startingPrice['price'] ?? null,
            'startingPriceSource' => $startingPrice['source'] ?? null,
            'prices' => $shop->priceLists->sortBy(fn (PriceList $p) => $p->listingOrder())->map(fn (PriceList $p) => [
                'service' => $p->service->name,
                'paperSize' => $p->paper_size?->value,
                'colorMode' => $p->color_mode?->value,
                'price' => $p->price,
                'unit' => $p->unit->value,
                'source' => $p->source->value,
                'note' => $p->displayNote(),
                'startsFrom' => $p->is_starting_price,
            ])->values(),
            'updatedAt' => $shop->updated_at?->translatedFormat('d M Y'),
        ];
    }
}
