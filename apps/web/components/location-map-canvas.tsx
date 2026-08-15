'use client';

import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
  useMap,
  type MapViewport,
} from '@/components/ui/map';
import { COLOMBIA_MAP_CENTER, type MapCoordinates } from '@/lib/map-location';

type LocationMapCanvasProps = {
  value: MapCoordinates | null;
  onChange: (value: MapCoordinates) => void;
};

export function LocationMapCanvas({ value, onChange }: LocationMapCanvasProps) {
  const selectedCenter: [number, number] = value
    ? [value.longitude, value.latitude]
    : [COLOMBIA_MAP_CENTER.longitude, COLOMBIA_MAP_CENTER.latitude];
  const [viewport, setViewport] = useState<Partial<MapViewport>>({
    center: selectedCenter,
    zoom: value ? 15 : 4.6,
    bearing: 0,
    pitch: 0,
  });

  return (
    <Map
      className="h-full min-h-80"
      viewport={viewport}
      onViewportChange={setViewport}
      onMapClick={onChange}
      cooperativeGestures
      minZoom={3}
      maxZoom={18}
      keyboard
      attributionControl={{ compact: true }}
    >
      <RecenterMap value={value} />
      <MapControls showZoom showLocate position="top-right" onLocate={onChange} />
      {value && (
        <MapMarker
          longitude={value.longitude}
          latitude={value.latitude}
          draggable
          onDragEnd={({ lng, lat }) => onChange({ longitude: lng, latitude: lat })}
        >
          <MarkerContent>
            <span
              role="img"
              aria-label="Ubicación seleccionada; también puedes editar las coordenadas debajo"
              className="bg-primary text-primary-foreground flex size-10 -translate-y-4 items-center justify-center rounded-full shadow-md"
            >
              <MapPin className="size-5" aria-hidden="true" />
            </span>
          </MarkerContent>
        </MapMarker>
      )}
    </Map>
  );
}

function RecenterMap({ value }: { value: MapCoordinates | null }) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded || !value) return;
    const center = map.getCenter();
    if (center.lat === value.latitude && center.lng === value.longitude) return;
    map.easeTo({
      center: [value.longitude, value.latitude],
      zoom: Math.max(map.getZoom(), 14),
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220,
    });
  }, [isLoaded, map, value]);

  return null;
}
