<?php

namespace App\Services\Directory;

use RuntimeException;

/**
 * The AI could not be reached. The message is Indonesian UI copy, shown to the user as is.
 */
class SearchAssistantUnavailable extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Fitur Cari pakai AI sedang tidak tersedia. Gunakan pencarian dan filter biasa dulu ya.');
    }
}
