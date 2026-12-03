/** Default map center: middle of CitraLand Surabaya. Matches the bounds in config/cariprint.php. */
export const CITRALAND_CENTER = { lat: -7.2875, lng: 112.637 };

type Point = { latitude: number; longitude: number };

/** Titik-titik terdekat dari pusat CitraLand, supaya tampilan awal peta berisi di layar selebar apa pun. */
export function nearestToCenter(
    points: Point[],
    count = 12,
): [number, number][] {
    const distance = (point: Point) =>
        Math.hypot(
            point.latitude - CITRALAND_CENTER.lat,
            point.longitude - CITRALAND_CENTER.lng,
        );

    return [...points]
        .sort((a, b) => distance(a) - distance(b))
        .slice(0, count)
        .map((point) => [point.latitude, point.longitude]);
}
