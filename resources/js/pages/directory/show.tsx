import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Scale } from 'lucide-react';
import { DirectionsButton } from '@/components/directory/directions-button';
import { Fastener, paperFor } from '@/components/directory/flyer-parts';
import { OpenStatusLine } from '@/components/directory/open-status-line';
import { OpeningHoursList } from '@/components/directory/opening-hours-list';
import {
    SourcedPrice,
    VerifiedIcon,
} from '@/components/directory/price-source-badge';
import { PriceTable, allEstimated } from '@/components/directory/price-table';
import { ReportShop } from '@/components/directory/report-shop';
import type { ReportingOptions } from '@/components/directory/report-shop';
import { ShopMap } from '@/components/directory/shop-map';
import { WhatsAppButton } from '@/components/directory/whatsapp-button';
import { Button } from '@/components/ui/button';
import { Tag } from '@/components/tag';
import { PageTitle, SectionHeading } from '@/components/page-header';
import { useDirectoryChanges } from '@/hooks/use-directory-changes';
import { formatRupiah } from '@/lib/format';
import { serviceLabel } from '@/lib/labels';
import { todayKey } from '@/lib/weekday';
import { pick } from '@/routes/compare';
import { index as directory } from '@/routes/directory';
import type { ShopDetail } from '@/types';

export default function ShopShow({
    shop,
    reporting,
}: {
    shop: ShopDetail;
    reporting: ReportingOptions;
}) {
    const { startingPrice, startingPriceSource } = shop;
    const estimatedOnly = allEstimated(shop.prices);

    useDirectoryChanges(() => router.reload({ only: ['shop'] }));

    return (
        <>
            <Head title={shop.name} />
            <main className="flex flex-col gap-8 px-4 py-6 sm:py-10">
                <Link
                    href={directory().url}
                    className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" aria-hidden /> Semua tempat
                </Link>

                <header
                    className={`relative mt-2 flex flex-col gap-3 rounded-sm p-6 paper-shadow sm:p-8 ${paperFor(shop.id)}`}
                >
                    <Fastener id={shop.id} />
                    <OpenStatusLine shop={shop} />
                    <PageTitle>{shop.name}</PageTitle>
                    <p className="text-muted-foreground">{shop.address}</p>
                    {startingPrice !== null && startingPriceSource && (
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-sm font-medium text-foreground/70">
                                Print mulai dari
                            </span>
                            <SourcedPrice source={startingPriceSource} inline>
                                <span className="rounded-sm bg-highlight px-2 font-display text-3xl font-extrabold tabular-nums">
                                    {formatRupiah(startingPrice)}
                                </span>
                            </SourcedPrice>
                        </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                        <DirectionsButton
                            latitude={shop.latitude}
                            longitude={shop.longitude}
                        />
                        <Button asChild variant="outline" className="min-h-11">
                            <Link
                                href={
                                    pick({ query: { tempat: [shop.slug] } }).url
                                }
                            >
                                <Scale aria-hidden />
                                Bandingkan dengan tempat lain
                            </Link>
                        </Button>
                        {shop.whatsapp && (
                            <WhatsAppButton
                                phone={shop.whatsapp}
                                message={`Halo ${shop.name}, saya mau tanya harga print.`}
                            />
                        )}
                    </div>
                </header>

                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                    <section className="flex flex-col gap-3">
                        <SectionHeading>Daftar harga</SectionHeading>
                        {estimatedOnly && (
                            <p className="text-sm text-muted-foreground">
                                <span className="font-medium text-foreground">
                                    Semua harga di sini masih perkiraan.
                                </span>{' '}
                                Belum dikonfirmasi langsung ke tempat print dan
                                bisa berbeda di lapangan.
                            </p>
                        )}
                        <PriceTable prices={shop.prices} />
                        {estimatedOnly ? (
                            shop.updatedAt && (
                                <p className="text-sm text-muted-foreground">
                                    Terakhir diperbarui {shop.updatedAt}.
                                </p>
                            )
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                <VerifiedIcon className="mr-1 inline size-4 align-text-bottom" />
                                <span className="font-medium text-foreground">
                                    Terverifikasi
                                </span>{' '}
                                berarti harganya sudah dikonfirmasi langsung ke
                                tempat print.{' '}
                                <span className="font-medium text-foreground">
                                    Perkiraan
                                </span>{' '}
                                berarti belum dikonfirmasi dan bisa berbeda di
                                lapangan.
                                {shop.updatedAt &&
                                    ` Terakhir diperbarui ${shop.updatedAt}.`}
                            </p>
                        )}
                    </section>

                    <aside className="flex flex-col gap-8">
                        <section className="flex flex-col gap-3">
                            <SectionHeading>Jam buka</SectionHeading>
                            <OpeningHoursList
                                hours={shop.openingHours}
                                today={todayKey()}
                            />
                        </section>

                        <section className="flex flex-col gap-3">
                            <SectionHeading>Layanan</SectionHeading>
                            <ul className="flex flex-wrap gap-2">
                                {shop.services.map((service) => (
                                    <li key={service}>
                                        <Tag>{serviceLabel(service)}</Tag>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </aside>
                </div>

                <section className="flex flex-col gap-3">
                    <SectionHeading>Lokasi</SectionHeading>
                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-8">
                        <ShopMap
                            shops={[shop]}
                            selectedId={shop.id}
                            heightClass="h-64 lg:h-52"
                        />
                        <div className="dog-ear relative flex flex-col items-start gap-3 rounded-sm bg-note-sky p-4 paper-shadow lg:justify-between lg:p-6">
                            <p className="font-medium lg:text-lg">
                                {shop.address}
                            </p>
                            <DirectionsButton
                                latitude={shop.latitude}
                                longitude={shop.longitude}
                                variant="outline"
                            />
                        </div>
                    </div>
                </section>

                <ReportShop slug={shop.slug} reporting={reporting} />
            </main>
        </>
    );
}
