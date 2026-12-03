<?php

namespace App\Services\Pricing;

use App\Enums\ColorMode;
use App\Enums\PaperSize;
use App\Enums\ShopService;
use App\Models\PriceList;
use App\Models\Shop;
use App\Services\Shops\OpeningStatus;
use Carbon\CarbonImmutable;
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
     * Only shops with a price list are lined up: a column of dashes would bury the shops that can be compared.
     * Shops with at least one verified price come first, so estimates never bury the surveyed ones. How many
     * published shops have no prices yet is returned too, so the page can say so.
     *
     * @return array{shops: array<int, array{id: int, name: string, address: string, slug: string, openState: string, estimatedOnly: bool}>, rows: list<array<string, mixed>>, withoutPrices: int}
     */
    public function forAllShops(): array
    {
        return [
            ...$this->build(Shop::published()->has('priceLists')->with('priceLists')->orderBy('name')->get()
                ->sortBy(fn (Shop $shop): bool => $this->hasOnlyEstimates($shop))),
            'withoutPrices' => Shop::published()->doesntHave('priceLists')->count(),
        ];
    }

    /**
     * @param  Collection<int, Shop>  $shops
     * @return array{shops: array<int, array{id: int, name: string, address: string, slug: string, openState: string, estimatedOnly: bool}>, rows: list<array<string, mixed>>}
     */
    public function build(Collection $shops): array
    {
        $shops = $shops->values();
        $now = CarbonImmutable::now('Asia/Jakarta');
        $rows = [];

        foreach ($shops as $column => $shop) {
            foreach ($shop->priceLists as $price) {
                $key = $this->key($price);
                $rows[$key] ??= ['price' => $price, 'prices' => array_fill(0, $shops->count(), null), 'marks' => array_fill(0, $shops->count(), null)];

                $current = $rows[$key]['prices'][$column];

                if ($current === null || $price->price < $current) {
                    $rows[$key]['prices'][$column] = $price->price;
                    $rows[$key]['marks'][$column] = $price->note === null && ! $price->is_starting_price && ! $price->isEstimated()
                        ? null
                        : ['note' => $price->note, 'startsFrom' => (bool) $price->is_starting_price, 'estimated' => $price->isEstimated()];
                }
            }
        }

        usort($rows, fn (array $a, array $b) => $this->order($a['price']) <=> $this->order($b['price']));

        return [
            'shops' => $shops->map(fn (Shop $shop) => [
                'id' => $shop->id,
                'name' => $shop->name,
                'address' => $shop->address,
                'slug' => $shop->slug,
                'openState' => $this->openingStatus->evaluate($shop->opening_hours ?? [], $now)->state->value,
                'estimatedOnly' => $this->hasOnlyEstimates($shop),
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

    private function hasOnlyEstimates(Shop $shop): bool
    {
        return $shop->priceLists->isNotEmpty() && $shop->priceLists->every(fn (PriceList $price) => $price->isEstimated());
    }

    /**
     * A "starts from" price is only a lower bound and an estimate is not a confirmed price, so neither can be the
     * cheapest nor hide a real price.
     *
     * @param  array<int, int|null>  $prices
     * @param  array<int, array{note: string|null, startsFrom: bool, estimated: bool}|null>  $marks
     * @return list<int>
     */
    private function cheapestColumns(array $prices, array $marks): array
    {
        $available = array_filter($prices, fn (?int $price, int $column) => $price !== null && ! ($marks[$column]['startsFrom'] ?? false) && ! ($marks[$column]['estimated'] ?? false), ARRAY_FILTER_USE_BOTH);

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

    /**
     * @return array{int, int, int}
     */
    private function order(PriceList $price): array
    {
        return [
            (int) array_search($price->service, ShopService::cases(), true),
            $price->paper_size === null ? 99 : (int) array_search($price->paper_size, PaperSize::cases(), true),
            $price->color_mode === null ? 99 : (int) array_search($price->color_mode, ColorMode::cases(), true),
        ];
    }
}
