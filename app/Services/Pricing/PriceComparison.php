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
     * @return array{shops: array<int, array{id: int, name: string, address: string, slug: string, whatsapp: string|null, openState: string}>, rows: list<array<string, mixed>>, withoutVerifiedPrices: int}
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
     * Estimated prices are left out by default. The shops the visitor picked themselves ($includeEstimated) keep them,
     * each cell says where its price came from, and an estimate is never called the cheapest.
     *
     * @param  Collection<int, Shop>  $shops
     * @return array{shops: array<int, array{id: int, name: string, address: string, slug: string, whatsapp: string|null, openState: string}>, rows: list<array<string, mixed>>}
     */
    public function build(Collection $shops, bool $includeEstimated = false): array
    {
        $shops = $shops->values();
        $now = CarbonImmutable::now('Asia/Jakarta');
        $rows = [];

        foreach ($shops as $column => $shop) {
            $prices = $includeEstimated ? $shop->priceLists : $shop->priceLists->reject(fn (PriceList $price) => $price->isEstimated());

            foreach ($prices as $price) {
                $key = $this->key($price);
                $rows[$key] ??= [
                    'price' => $price,
                    'prices' => array_fill(0, $shops->count(), null),
                    'marks' => array_fill(0, $shops->count(), null),
                    'sources' => array_fill(0, $shops->count(), null),
                ];

                $current = $rows[$key]['prices'][$column];
                $currentSource = $rows[$key]['sources'][$column];
                $source = $price->isEstimated() ? PriceSource::Estimated->value : PriceSource::Verified->value;

                // A confirmed price always wins over an estimate for the same service at the same shop.
                $better = $current === null
                    || ($currentSource === PriceSource::Estimated->value && $source === PriceSource::Verified->value)
                    || ($currentSource === $source && $price->price < $current);

                if ($better) {
                    $rows[$key]['prices'][$column] = $price->price;
                    $rows[$key]['sources'][$column] = $source;
                    $note = $price->displayNote();
                    $rows[$key]['marks'][$column] = $note === null && ! $price->is_starting_price
                        ? null
                        : ['note' => $note, 'startsFrom' => (bool) $price->is_starting_price];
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
                'whatsapp' => $shop->whatsapp,
                'openState' => $this->openingStatus->evaluate($shop->opening_hours ?? [], $now)->state->value,
            ])->all(),
            'rows' => array_map(fn (array $row) => [
                'service' => $row['price']->service->name,
                'paperSize' => $row['price']->paper_size?->value,
                'colorMode' => $row['price']->color_mode?->value,
                'unit' => $row['price']->unit->value,
                'prices' => $row['prices'],
                'marks' => $row['marks'],
                'sources' => $row['sources'],
                'cheapest' => $this->cheapestColumns($row['prices'], $row['marks'], $row['sources']),
            ], $rows),
        ];
    }

    /**
     * A "starts from" price is only a lower bound, so it can neither be the cheapest nor hide a real price.
     *
     * @param  array<int, int|null>  $prices
     * @param  array<int, array{note: string|null, startsFrom: bool}|null>  $marks
     * @param  array<int, string|null>  $sources
     * @return list<int>
     */
    private function cheapestColumns(array $prices, array $marks, array $sources): array
    {
        $available = array_filter(
            $prices,
            fn (?int $price, int $column) => $price !== null
                && ! ($marks[$column]['startsFrom'] ?? false)
                && $sources[$column] === PriceSource::Verified->value,
            ARRAY_FILTER_USE_BOTH,
        );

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
