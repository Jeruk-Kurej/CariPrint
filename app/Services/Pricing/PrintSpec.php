<?php

namespace App\Services\Pricing;

use App\Enums\PaperSize;
use App\Enums\ShopService;

/**
 * What the user wants printed. Produced from the user's text by PrintRequestReader,
 * then priced by PriceCalculator. Duplex does not change the price in this version.
 * $pages is set only when the user pointed at specific pages instead of giving a number of pages.
 * $assumed names the values the user never stated and the reader filled in with a default: 'paperSize' or 'copies'.
 */
readonly class PrintSpec
{
    /**
     * @param  list<string>  $assumed
     */
    public function __construct(
        public PaperSize $paperSize,
        public int $bwPages,
        public int $colorPages,
        public int $copies = 1,
        public ?ShopService $binding = null,
        public ?PageSelection $pages = null,
        public array $assumed = [],
    ) {}

    /**
     * The spec as the agent page reads it, so the user can review and edit it on the slip.
     *
     * @return array{paperSize: string, bwPages: int, colorPages: int, bwRuns: list<array{from: int, to: int}>, colorRuns: list<array{from: int, to: int}>, copies: int, binding: string|null, assumed: list<string>}
     */
    public function toArray(): array
    {
        return [
            'paperSize' => $this->paperSize->value,
            'bwPages' => $this->bwPages,
            'colorPages' => $this->colorPages,
            'bwRuns' => $this->pages?->blackWhiteRuns() ?? [],
            'colorRuns' => $this->pages?->colorRuns() ?? [],
            'copies' => $this->copies,
            'binding' => $this->binding?->value,
            'assumed' => $this->assumed,
        ];
    }
}
