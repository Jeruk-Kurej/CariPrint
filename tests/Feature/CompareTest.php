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

test('the picked shops page lines up the chosen published shops in the order they were picked', function () {
    $print = ['service' => ShopService::Print, 'paper_size' => PaperSize::A4, 'color_mode' => ColorMode::BlackWhite, 'unit' => PriceUnit::Page];
    PriceList::factory()->for(Shop::factory()->create(['slug' => 'alfa', 'whatsapp' => '6281234']))->verified()->create([...$print, 'price' => 500]);
    PriceList::factory()->for(Shop::factory()->create(['slug' => 'beta']))->create([...$print, 'price' => 400]);
    Shop::factory()->draft()->create(['slug' => 'draf']);

    $this->get('/bandingkan/pilihan?toko=beta,draf,tidak-ada,alfa,beta')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('compare/selected')
            ->has('shops', 2)
            ->where('shops.0.slug', 'beta')
            ->where('shops.1.whatsapp', '6281234')
            ->where('rows.0.prices', [400, 500])
            ->where('rows.0.marks.0.estimated', true));
});

test('the picked shops page takes at most the configured number of shops', function () {
    config(['cariprint.compare.max_shops' => 2]);
    Shop::factory()->createMany([['slug' => 'a'], ['slug' => 'b'], ['slug' => 'c']]);

    $this->get('/bandingkan/pilihan?toko=a,b,c')
        ->assertInertia(fn (Assert $page) => $page->has('shops', 2)->where('shops.1.slug', 'b'));
});

test('the picked shops page opens empty without a selection', function () {
    $this->get('/bandingkan/pilihan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('shops', 0)->has('rows', 0));
});
