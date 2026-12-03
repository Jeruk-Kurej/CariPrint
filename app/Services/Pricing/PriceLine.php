<?php

namespace App\Services\Pricing;

readonly class PriceLine
{
    public function __construct(
        public string $label,
        public int $unitPrice,
        public int $quantity,
        public bool $startsFrom = false,
        public bool $estimated = false,
    ) {}

    public function subtotal(): int
    {
        return $this->unitPrice * $this->quantity;
    }
}
