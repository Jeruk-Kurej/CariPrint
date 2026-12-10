<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompareSelectedRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'toko' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Shop slugs from the shareable link, e.g. ?toko=alfa-print,beta-print. Order is kept, duplicates and blanks are
     * dropped, and only the first few count.
     *
     * @return list<string>
     */
    public function slugs(): array
    {
        $slugs = array_filter(array_map('trim', explode(',', (string) $this->input('toko'))));

        return array_slice(array_values(array_unique($slugs)), 0, (int) config('cariprint.compare.max_shops'));
    }
}
