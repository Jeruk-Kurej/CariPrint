<?php

namespace App\Http\Controllers;

use App\Models\Shop;
use App\Services\Pricing\PriceComparison;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompareController extends Controller
{
    /** Most shops that can be put side by side; more than this stops fitting on a phone. */
    public const MAX_PICKED = 3;

    public function index(PriceComparison $comparison): Response
    {
        return Inertia::render('compare/index', $comparison->forAllShops());
    }

    /**
     * Two or three shops the visitor chose, side by side. Unlike the table, shops that only have estimated prices can
     * be picked here, and every cell says whether its price is confirmed.
     */
    public function pick(Request $request, PriceComparison $comparison): Response
    {
        $slugs = collect((array) $request->query('tempat', []))
            ->filter(fn ($slug) => is_string($slug) && $slug !== '')
            ->map(fn (string $slug): string => $slug)
            ->unique()
            ->take(self::MAX_PICKED * 3)
            ->values();

        $order = $slugs->flip();

        $selected = Shop::published()
            ->with('priceLists')
            ->whereIn('slug', $slugs)
            ->get()
            ->sortBy(fn (Shop $shop) => $order[$shop->slug] ?? self::MAX_PICKED)
            ->take(self::MAX_PICKED)
            ->values();

        $term = trim((string) $request->query('cari', ''));

        return Inertia::render('compare/pick', [
            ...$comparison->build($selected, includeEstimated: true),
            'term' => $term,
            'suggestions' => $this->suggestions($term, $selected->modelKeys()),
            'maxPicked' => self::MAX_PICKED,
        ]);
    }

    /**
     * Shops with a price list whose name or address contains every word typed, leaving out those already picked.
     *
     * @param  array<int, int|string>  $pickedIds
     * @return array<int, array{name: string, slug: string, address: string}>
     */
    private function suggestions(string $term, array $pickedIds): array
    {
        if (mb_strlen($term) < 2) {
            return [];
        }

        $words = preg_split('/\s+/', mb_strtolower($term), -1, PREG_SPLIT_NO_EMPTY) ?: [];

        return Shop::published()
            ->has('priceLists')
            ->whereNotIn('id', $pickedIds)
            ->where(function (Builder $query) use ($words) {
                foreach (array_slice($words, 0, 5) as $word) {
                    $like = '%'.addcslashes($word, '\\%_').'%';
                    $query->whereRaw("LOWER(name || ' ' || address) LIKE ? ESCAPE '\\'", [$like]);
                }
            })
            ->orderBy('name')
            ->limit(8)
            ->get(['name', 'slug', 'address'])
            ->map(fn (Shop $shop) => ['name' => $shop->name, 'slug' => $shop->slug, 'address' => $shop->address])
            ->values()
            ->all();
    }
}
