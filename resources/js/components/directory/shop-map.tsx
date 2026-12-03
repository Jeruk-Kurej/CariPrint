import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { CITRALAND_CENTER, nearestToCenter } from '@/lib/map';
import { markerColor, markerRingColor } from '@/lib/map-colors';
import type { ShopSummary } from '@/types';

type MapShop = Pick<
    ShopSummary,
    'id' | 'name' | 'latitude' | 'longitude' | 'openState'
>;

type Props = {
    shops: MapShop[];
    selectedId: number | null;
    onSelect?: (id: number) => void;
    heightClass?: string;
};

/** Peta (Leaflet) dengan tile Esri World Street Map: gratis dan tanpa API key. */
export function ShopMap({
    shops,
    selectedId,
    onSelect,
    heightClass = 'h-72 lg:h-[30rem]',
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const initialShopsRef = useRef(shops);

    useEffect(() => {
        if (!containerRef.current) {
            return;
        }

        const map = L.map(containerRef.current, {
            center: [CITRALAND_CENTER.lat, CITRALAND_CENTER.lng],
            zoom: 15,
            scrollWheelZoom: false,
        });

        L.tileLayer(
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
            {
                maxZoom: 19,
                attribution:
                    'Tiles &copy; <a href="https://www.esri.com">Esri</a> &mdash; Esri, DeLorme, NAVTEQ, and the GIS User Community',
            },
        ).addTo(map);

        const nearby = nearestToCenter(initialShopsRef.current);

        if (nearby.length > 0) {
            map.fitBounds(nearby, {
                paddingTopLeft: [56, 24],
                paddingBottomRight: [24, 48],
                maxZoom: 15,
                animate: false,
            });
        }

        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        const selected = shops.find((shop) => shop.id === selectedId);

        if (map && selected) {
            map.setView([selected.latitude, selected.longitude], 16);
        }
    }, [selectedId, shops]);

    useEffect(() => {
        const map = mapRef.current;

        if (!map) {
            return;
        }

        const markers = L.layerGroup().addTo(map);

        shops.forEach((shop) => {
            const isSelected = shop.id === selectedId;

            L.circleMarker([shop.latitude, shop.longitude], {
                radius: isSelected ? 9 : 7,
                color: markerRingColor(),
                weight: isSelected ? 3 : 2,
                fillColor: markerColor(shop.openState),
                fillOpacity: 1,
            })
                .bindTooltip(shop.name, {
                    permanent: isSelected,
                    direction: 'top',
                    offset: [0, -8],
                    className: 'w-max max-w-48 text-center whitespace-normal!',
                })
                .on('click', () => onSelect?.(shop.id))
                .addTo(markers);
        });

        return () => {
            markers.remove();
        };
    }, [shops, selectedId, onSelect]);

    return (
        <div
            className={`relative isolate w-full overflow-hidden paper-card ${heightClass}`}
        >
            <div ref={containerRef} className="absolute inset-0" />
        </div>
    );
}
