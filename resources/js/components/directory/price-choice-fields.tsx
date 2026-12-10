import { SegmentedControl } from '@/components/segmented-control';
import { colorChoiceLabels, paperLabels } from '@/lib/price-choice';
import type { ColorChoice, PaperChoice, PriceChoice } from '@/lib/price-choice';

/** Pilihan sedikit dan pendek, jadi semuanya langsung terlihat; "Semua" cukup karena judulnya sudah di kiri. */
function options<T extends string>(labels: Record<T, string>) {
    return (Object.keys(labels) as T[]).map((value) => ({
        value,
        label: value === 'any' ? 'Semua' : labels[value],
    }));
}

const paperOptions = options<PaperChoice>(paperLabels);
const colorOptions = options<ColorChoice>(colorChoiceLabels);

/** Ukuran kertas dan jenis cetak sebagai tombol pilihan, bukan dropdown, karena opsinya hanya tiga atau empat. */
export function PriceChoiceFields({
    value,
    onChange,
}: {
    value: PriceChoice;
    onChange: (changes: Partial<PriceChoice>) => void;
}) {
    return (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div className="flex items-center gap-2">
                <span className="w-12 shrink-0 text-sm font-semibold sm:w-auto">
                    Kertas
                </span>
                <SegmentedControl
                    label="Ukuran kertas"
                    value={value.paper}
                    options={paperOptions}
                    onChange={(paper) => onChange({ paper })}
                />
            </div>
            <div className="flex items-center gap-2">
                <span className="w-12 shrink-0 text-sm font-semibold sm:w-auto">
                    Cetak
                </span>
                <SegmentedControl
                    label="Hitam-putih atau warna"
                    value={value.color}
                    options={colorOptions}
                    onChange={(color) => onChange({ color })}
                />
            </div>
        </div>
    );
}
