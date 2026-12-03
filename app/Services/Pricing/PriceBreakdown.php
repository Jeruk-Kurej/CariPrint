<?php

namespace App\Services\Pricing;

readonly class PriceBreakdown
{
    /**
     * @param  list<PriceLine>  $lines
     * @param  list<string>  $missing  Services the shop does not have a price for.
     */
    public function __construct(
        public array $lines,
        public array $missing,
    ) {}

    /** A shop without a needed price is "tidak tersedia", never a total of zero. */
    public function isAvailable(): bool
    {
        return $this->missing === [];
    }

    /** True when any line is only a "starts from" price, so the total is a minimum. */
    public function isMinimum(): bool
    {
        return array_any($this->lines, fn (PriceLine $line) => $line->startsFrom);
    }

    /** True when any line comes from a price nobody has confirmed. */
    public function isEstimated(): bool
    {
        return array_any($this->lines, fn (PriceLine $line) => $line->estimated);
    }

    public function total(): ?int
    {
        return $this->isAvailable()
            ? array_sum(array_map(fn (PriceLine $line) => $line->subtotal(), $this->lines))
            : null;
    }
}
