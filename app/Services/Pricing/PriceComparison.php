<?php

namespace App\Services\Pricing;

use App\Enums\PriceSource;
use App\Models\PriceList;
use App\Models\Shop;
use App\Services\Shops\OpeningStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

/**
 * Lines up every shop's price for the same service so students can compare them. The cheapest cell per row is
 * decided here, never in the browser or by AI (core rule 1).
 */
class PriceComparison
{
    public function __construct(
        private readonly OpeningStatus $openingStatus = new OpeningStatus,
    ) {}

    /**
     * Only shops with a verified price are lined up: estimates are not worth comparing and a column of dashes would
     * bury the shops that can be. How many published shops are left out is returned too, so the page can say so.
     *
     * @return array{shops: array<int, array{id: int, name: string, address: string, slug: string, openState: string}>, rows: list<array<string, mixed>>, withoutVerifiedPrices: int}
     */
    public function forAllShops(): array
    {
        $verified = fn (Builder $prices) => $prices->where('source', PriceSource::Verified);

        return [
            ...$this->build(Shop::published()->whereHas('priceLists', $verified)->with('priceLists')->orderBy('name')->get()),
            'withoutVerifiedPrices' => Shop::published()->whereDoesntHave('priceLists', $verified)->count(),
        ];
    }

    /**
     * The few shops a student picked, in the order they picked them. Most shops only have estimated prices, so those
     * are lined up too and marked, while a verified price for the same service always wins over an estimate.
     *
     * @param  list<string>  $slugs
     * @return array{shops: array<int, array<string, mixed>>, rows: list<array<string, mixed>>}
     */
    public function forShops(array $slugs): array
    {
        $shops = Shop::published()->whereIn('slug', $slugs)->with('priceLists')->get()
            ->sortBy(fn (Shop $shop) => array_search($shop->slug, $slugs, true))
            ->values();
        $result = $this->build($shops, withEstimates: true);

        foreach ($shops as $column => $shop) {
            $result['shops'][$column] += [
                'whatsapp' => $shop->whatsapp,
                'latitude' => $shop->latitude,
                'longitude' => $shop->longitude,
            ];
        }

        return $result;
    }

    /**
     * @param  Collection<int, Shop>  $shops
     * @return array{shops: array<int, array{id: int, name: string, address: string, slug: string, openState: string}>, rows: list<array<string, mixed>>}
     */
    public function build(Collection $shops, bool $withEstimates = false): array
    {
        $shops = $shops->values();
        $now = CarbonImmutable::now('Asia/Jakarta');
        $rows = [];

        foreach ($shops as $column => $shop) {
            $usable = $shop->priceLists
                ->reject(fn (PriceList $price) => ! $withEstimates && $price->isEstimated())
                ->sortBy(fn (PriceList $price) => $price->isEstimated());

            foreach ($usable as $price) {
                $key = $this->key($price);
                $rows[$key] ??= ['price' => $price, 'prices' => array_fill(0, $shops->count(), null), 'marks' => array_fill(0, $shops->count(), null)];

                $current = $rows[$key]['prices'][$column];
                $currentIsEstimate = $rows[$key]['marks'][$column]['estimated'] ?? false;

                if ($current === null || ($price->price < $current && $price->isEstimated() === $currentIsEstimate)) {
                    $rows[$key]['prices'][$column] = $price->price;
                    $rows[$key]['marks'][$column] = $this->mark($price);
                }
            }
        }

        usort($rows, fn (array $a, array $b) => $a['price']->listingOrder() <=> $b['price']->listingOrder());

        return [
            'shops' => $shops->map(fn (Shop $shop) => [
                'id' => $shop->id,
                'name' => $shop->name,
                'address' => $shop->address,
                'slug' => $shop->slug,
                'openState' => $this->openingStatus->evaluate($shop->opening_hours ?? [], $now)->state->value,
            ])->all(),
            'rows' => array_map(fn (array $row) => [
                'service' => $row['price']->service->name,
                'paperSize' => $row['price']->paper_size?->value,
                'colorMode' => $row['price']->color_mode?->value,
                'unit' => $row['price']->unit->value,
                'prices' => $row['prices'],
                'marks' => $row['marks'],
                'cheapest' => $this->cheapestColumns($row['prices'], $row['marks']),
            ], $rows),
        ];
    }

    /**
     * What a cell needs besides the number, or null when the price is a plain verified one.
     *
     * @return array{note: string|null, startsFrom: bool, estimated: bool}|null
     */
    private function mark(PriceList $price): ?array
    {
        $note = $price->displayNote();

        if ($note === null && ! $price->is_starting_price && ! $price->isEstimated()) {
            return null;
        }

        return ['note' => $note, 'startsFrom' => (bool) $price->is_starting_price, 'estimated' => $price->isEstimated()];
    }

    /**
     * A "starts from" price is only a lower bound, so it can neither be the cheapest nor hide a real price.
     *
     * @param  array<int, int|null>  $prices
     * @param  array<int, array{note: string|null, startsFrom: bool, estimated: bool}|null>  $marks
     * @return list<int>
     */
    private function cheapestColumns(array $prices, array $marks): array
    {
        $available = array_filter($prices, fn (?int $price, int $column) => $price !== null && ! ($marks[$column]['startsFrom'] ?? false), ARRAY_FILTER_USE_BOTH);

        if (count($available) < 2) {
            return [];
        }

        $lowest = min($available);

        return array_keys(array_filter($available, fn (int $price) => $price === $lowest));
    }

    private function key(PriceList $price): string
    {
        return implode('|', [
            $price->service->value,
            $price->paper_size?->value,
            $price->color_mode?->value,
            $price->unit->value,
        ]);
    }
}
