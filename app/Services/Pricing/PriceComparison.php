<?php

namespace App\Services\Pricing;

use App\Enums\ColorMode;
use App\Enums\PaperSize;
use App\Enums\PriceSource;
use App\Enums\ShopService;
use App\Models\PriceList;
use App\Models\Shop;
use App\Services\Shops\OpeningStatus;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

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
     * @param  Collection<int, Shop>  $shops
     * @return array{shops: array<int, array{id: int, name: string, address: string, slug: string, openState: string}>, rows: list<array<string, mixed>>}
     */
    public function build(Collection $shops): array
    {
        $shops = $shops->values();
        $now = CarbonImmutable::now('Asia/Jakarta');
        $rows = [];

        foreach ($shops as $column => $shop) {
            foreach ($shop->priceLists->reject(fn (PriceList $price) => $price->isEstimated()) as $price) {
                $key = $this->key($price);
                $rows[$key] ??= ['price' => $price, 'prices' => array_fill(0, $shops->count(), null), 'marks' => array_fill(0, $shops->count(), null)];

                $current = $rows[$key]['prices'][$column];

                if ($current === null || $price->price < $current) {
                    $rows[$key]['prices'][$column] = $price->price;
                    $note = $this->shortNote($price);
                    $rows[$key]['marks'][$column] = $note === null && ! $price->is_starting_price
                        ? null
                        : ['note' => $note, 'startsFrom' => (bool) $price->is_starting_price];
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
     * A "starts from" price is only a lower bound, so it can neither be the cheapest nor hide a real price.
     *
     * @param  array<int, int|null>  $prices
     * @param  array<int, array{note: string|null, startsFrom: bool}|null>  $marks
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

    /**
     * The table already writes "mulai" before a starting price, so the note does not say it a second time.
     */
    private function shortNote(PriceList $price): ?string
    {
        if ($price->note === null || ! $price->is_starting_price) {
            return $price->note;
        }

        $rest = trim(Str::replaceStart('Harga mulai dari.', '', $price->note));

        return $rest === '' ? null : $rest;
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
