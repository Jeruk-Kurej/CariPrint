<?php

namespace App\Enums;

enum ShopService: string
{
    case Print = 'print';
    case Photocopy = 'photocopy';
    case Scan = 'scan';
    case Laminating = 'laminating';
    case SpiralBinding = 'spiral_binding';
    case TapeBinding = 'tape_binding';
    case HardcoverBinding = 'hardcover_binding';

    public function label(): string
    {
        return match ($this) {
            self::Print => 'Print',
            self::Photocopy => 'Fotokopi',
            self::Scan => 'Scan',
            self::Laminating => 'Laminating',
            self::SpiralBinding => 'Jilid spiral',
            self::TapeBinding => 'Jilid lakban',
            self::HardcoverBinding => 'Jilid hardcover',
        };
    }
}
