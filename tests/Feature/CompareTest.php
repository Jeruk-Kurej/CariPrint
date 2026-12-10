<?php

use App\Enums\ColorMode;
use App\Enums\PaperSize;
use App\Enums\PriceUnit;
use App\Enums\ShopService;
use App\Models\PriceList;
use App\Models\Shop;
use Inertia\Testing\AssertableInertia as Assert;

test('compare page lines up prices and flags the cheapest shop', function () {
    $print = ['service' => ShopService::Print, 'paper_size' => PaperSize::A4, 'color_mode' => ColorMode::BlackWhite, 'unit' => PriceUnit::Page];

    $alfa = Shop::factory()->create(['name' => 'Alfa Print']);
    PriceList::factory()->for($alfa)->verified()->create([...$print, 'price' => 500]);
    $beta = Shop::factory()->create(['name' => 'Beta Print']);
    PriceList::factory()->for($beta)->verified()->create([...$print, 'price' => 300]);

    $this->get('/bandingkan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('compare/index')
            ->has('shops', 2)
            ->where('rows.0.prices', [500, 300])
            ->where('rows.0.cheapest', [1]));
});

test('compare page works with no shops', function () {
    $this->get('/bandingkan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('shops', 0)->has('rows', 0));
});

test('information pages are public', function (string $path, string $component) {
    $this->get($path)->assertOk()->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    ['/cara-kerja', 'info/how-it-works'],
    ['/tentang', 'info/about'],
    ['/pertanyaan', 'info/faq'],
]);

test('compare page lists only shops that have verified prices and says how many do not', function () {
    PriceList::factory()->for(Shop::factory()->create(['name' => 'Ada Harga', 'address' => 'Jl. Ngagel 1']))->verified()->create();
    Shop::factory()->count(2)->create();
    Shop::factory()->draft()->create();

    $this->get('/bandingkan')->assertInertia(fn (Assert $page) => $page
        ->has('shops', 1)
        ->where('shops.0.name', 'Ada Harga')
        ->where('shops.0.address', 'Jl. Ngagel 1')
        ->where('withoutVerifiedPrices', 2));
});

test('compare page leaves out estimated prices and shops that only have estimates', function () {
    $surveyed = Shop::factory()->create(['name' => 'Zeta Print']);
    PriceList::factory()->for($surveyed)->verified()->create(['paper_size' => PaperSize::A4, 'price' => 1000]);
    PriceList::factory()->for($surveyed)->create(['paper_size' => PaperSize::F4]);
    PriceList::factory()->for(Shop::factory()->create(['name' => 'Alfa Print']))->create();

    $this->get('/bandingkan')->assertInertia(fn (Assert $page) => $page
        ->has('shops', 1)
        ->where('shops.0.name', 'Zeta Print')
        ->has('rows', 1)
        ->where('rows.0.prices', [1000])
        ->where('withoutVerifiedPrices', 1));
});

test('picked shops are lined up in the order asked and keep estimated prices with their source', function () {
    $verified = Shop::factory()->create(['name' => 'Alfa Print', 'slug' => 'alfa-print']);
    PriceList::factory()->for($verified)->verified()->create(['paper_size' => PaperSize::A4, 'price' => 500]);
    $estimated = Shop::factory()->create(['name' => 'Beta Print', 'slug' => 'beta-print']);
    PriceList::factory()->for($estimated)->create(['paper_size' => PaperSize::A4, 'price' => 300]);

    $this->get('/bandingkan/pilihan?tempat[]=beta-print&tempat[]=alfa-print')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('compare/pick')
            ->where('shops.0.slug', 'beta-print')
            ->where('shops.1.slug', 'alfa-print')
            ->where('rows.0.prices', [300, 500])
            ->where('rows.0.sources', ['estimated', 'verified'])
            ->where('rows.0.cheapest', []));
});

test('only confirmed prices can be the cheapest when picking shops', function () {
    foreach ([['one', 500], ['two', 300]] as [$slug, $price]) {
        $shop = Shop::factory()->create(['slug' => $slug]);
        PriceList::factory()->for($shop)->verified()->create(['paper_size' => PaperSize::A4, 'price' => $price]);
    }

    $this->get('/bandingkan/pilihan?tempat[]=one&tempat[]=two')
        ->assertInertia(fn (Assert $page) => $page->where('rows.0.cheapest', [1]));
});

test('picking leaves out drafts, unknown slugs and anything past three shops', function () {
    foreach (['a', 'b', 'c', 'd'] as $slug) {
        PriceList::factory()->for(Shop::factory()->create(['slug' => $slug]))->verified()->create();
    }
    PriceList::factory()->for(Shop::factory()->draft()->create(['slug' => 'draf']))->verified()->create();

    $this->get('/bandingkan/pilihan?tempat[]=a&tempat[]=draf&tempat[]=nope&tempat[]=b')
        ->assertInertia(fn (Assert $page) => $page
            ->has('shops', 2)
            ->where('shops.0.slug', 'a')
            ->where('shops.1.slug', 'b'));

    $this->get('/bandingkan/pilihan?tempat[]=a&tempat[]=b&tempat[]=c&tempat[]=d')
        ->assertInertia(fn (Assert $page) => $page->has('shops', 3)->where('shops.2.slug', 'c'));
});

test('picking suggests published shops with prices that match the words typed', function () {
    PriceList::factory()->for(Shop::factory()->create(['name' => 'Mawar Copy', 'address' => 'Jl. Raya Made', 'slug' => 'mawar']))->create();
    PriceList::factory()->for(Shop::factory()->create(['name' => 'Melati Print', 'address' => 'Jl. Raya Made', 'slug' => 'melati']))->create();
    PriceList::factory()->for(Shop::factory()->create(['name' => 'Mawar Lain', 'address' => 'Jl. Gubeng', 'slug' => 'lain']))->create();
    Shop::factory()->create(['name' => 'Mawar Tanpa Harga', 'slug' => 'tanpa']);

    $this->get('/bandingkan/pilihan?tempat[]=melati&cari=mawar made')
        ->assertInertia(fn (Assert $page) => $page
            ->has('suggestions', 1)
            ->where('suggestions.0.slug', 'mawar'));

    $this->get('/bandingkan/pilihan?cari=m')->assertInertia(fn (Assert $page) => $page->has('suggestions', 0));
});
