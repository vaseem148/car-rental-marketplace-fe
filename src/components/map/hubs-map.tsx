'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet';
import type { Location } from '@/lib/api/types';

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function pin(label: string) {
  const span = document.createElement('span');
  span.textContent = label;
  return L.divIcon({ className: 'hub-pin', html: span.outerHTML, iconSize: [0, 0] });
}

/** Pickup hubs across Dubai and Sharjah. */
export default function HubsMap({
  locations,
  locale,
  highlight,
  zoom = 10,
}: {
  locations: Location[];
  locale: string;
  highlight?: string;
  zoom?: number;
}) {
  const focus = locations.find((location) => location.code === highlight);
  const center: [number, number] = focus ? [focus.lat, focus.lng] : [25.17, 55.33];
  return (
    <MapContainer
      center={center}
      zoom={focus ? 12 : zoom}
      scrollWheelZoom={false}
      className="size-full"
    >
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      {locations.map((location) => {
        const name = locale === 'ar' ? location.nameAr : location.nameEn;
        return (
          <Marker key={location.code} position={[location.lat, location.lng]} icon={pin(name)}>
            <Tooltip direction="top" offset={[0, -28]}>
              {location.emirate}
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
