<?php

namespace App\Models;

use App\Enums\ColorMode;
use App\Enums\PaperSize;
use App\Enums\PriceSource;
use App\Enums\PriceUnit;
use App\Enums\ShopService;
use App\Observers\PriceListObserver;
use Database\Factories\PriceListFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * Price of one service at one shop, stored as whole Rupiah.
 *
 * @property int $id
 * @property int $shop_id
 * @property ShopService $service
 * @property PaperSize|null $paper_size
 * @property ColorMode|null $color_mode
 * @property int $price
 * @property PriceUnit $unit
 * @property PriceSource $source
 * @property string|null $note Short remark shown next to the price, e.g. "1.000 per 3 lembar".
 * @property bool $is_starting_price The price is a lower bound ("mulai"), so it is never called the cheapest.
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['service', 'paper_size', 'color_mode', 'price', 'unit', 'source', 'note', 'is_starting_price'])]
#[ObservedBy(PriceListObserver::class)]
class PriceList extends Model
{
    /** @use HasFactory<PriceListFactory> */
    use HasFactory;

    /** @var array<string, mixed> */
    protected $attributes = ['is_starting_price' => false];

    /**
     * @return BelongsTo<Shop, $this>
     */
    public function shop(): BelongsTo
    {
        return $this->belongsTo(Shop::class);
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'service' => ShopService::class,
            'paper_size' => PaperSize::class,
            'color_mode' => ColorMode::class,
            'price' => 'integer',
            'unit' => PriceUnit::class,
            'source' => PriceSource::class,
            'is_starting_price' => 'boolean',
        ];
    }

    /**
     * The order every price listing follows: service, then paper size, then colour, as the enums declare them.
     *
     * @return array{int, int, int}
     */
    public function listingOrder(): array
    {
        return [
            (int) array_search($this->service, ShopService::cases(), true),
            $this->paper_size === null ? 99 : (int) array_search($this->paper_size, PaperSize::cases(), true),
            $this->color_mode === null ? 99 : (int) array_search($this->color_mode, ColorMode::cases(), true),
        ];
    }

    public function isEstimated(): bool
    {
        return $this->source === PriceSource::Estimated;
    }

    /**
     * The note as students read it: pages already write "mulai" before a starting price, so the note does not say it
     * a second time.
     */
    public function displayNote(): ?string
    {
        if ($this->note === null || ! $this->is_starting_price) {
            return $this->note;
        }

        $rest = trim(Str::replaceStart('Harga mulai dari.', '', $this->note));

        return $rest === '' ? null : $rest;
    }
}
