'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import {
  googleMapsDirectionsUrl,
  googleMapsPlaceUrl,
  type MapCoordinates,
} from '@/lib/map-location';
import { Button } from '@/components/ui/button';
import { Map, MapControls, MapMarker, MarkerContent } from '@/components/ui/map';

type PublicationLocationProps = {
  coordinates: MapCoordinates | null;
  precision: 'EXACT' | 'APPROXIMATE' | 'MUNICIPALITY' | null;
  neighborhood?: string | null;
  address?: string | null;
  directions?: string | null;
  googleMapsUrl?: string | null;
};

const precisionLabels = {
  EXACT: 'Punto exacto',
  APPROXIMATE: 'Ubicación aproximada',
  MUNICIPALITY: 'Centro del municipio',
} as const;

export function PublicationLocation({
  coordinates,
  precision,
  neighborhood,
  address,
  directions,
  googleMapsUrl,
}: PublicationLocationProps) {
  const [copied, setCopied] = useState(false);
  const isExact = precision === 'EXACT';
  const placeUrl = isExact
    ? googleMapsUrl || (coordinates ? googleMapsPlaceUrl(coordinates) : null)
    : coordinates
      ? googleMapsPlaceUrl(coordinates)
      : googleMapsUrl;
  const directionsUrl = isExact
    ? coordinates
      ? googleMapsDirectionsUrl(coordinates)
      : googleMapsUrl
    : null;

  return (
    <section className="border-border mt-8 border-y py-7" aria-labelledby="location-heading">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <h2 id="location-heading" className="text-xl font-bold">
            Ubicación
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {precision ? precisionLabels[precision] : 'Referencia compartida por la comunidad'}
          </p>
        </div>
        {coordinates && isExact && (
          <p className="text-muted-foreground mt-2 font-mono text-xs tabular-nums sm:mt-1">
            {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
          </p>
        )}
      </div>

      {(address || neighborhood || directions) && (
        <div className="mt-4 max-w-2xl space-y-1 text-sm leading-6">
          {(address || neighborhood) && (
            <p>{[address, neighborhood].filter(Boolean).join(' · ')}</p>
          )}
          {directions && <p className="text-muted-foreground">{directions}</p>}
        </div>
      )}

      {coordinates && (
        <div className="border-border bg-muted/25 mt-5 h-80 overflow-hidden rounded-xl border sm:h-96">
          <Map
            ariaLabel="Mapa de la ubicación de esta publicación"
            center={[coordinates.longitude, coordinates.latitude]}
            zoom={14}
            cooperativeGestures
            minZoom={3}
            maxZoom={18}
            keyboard
          >
            <MapControls showZoom position="top-right" />
            <MapMarker longitude={coordinates.longitude} latitude={coordinates.latitude}>
              <MarkerContent>
                <span className="bg-primary text-primary-foreground flex size-11 -translate-y-5 items-center justify-center rounded-full shadow-md">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
              </MarkerContent>
            </MapMarker>
          </Map>
        </div>
      )}

      {(placeUrl || directionsUrl || coordinates) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {placeUrl && (
            <Button
              variant="outline"
              render={<a href={placeUrl} target="_blank" rel="noreferrer" />}
            >
              <ExternalLink data-icon="inline-start" />
              {isExact ? 'Abrir en Google Maps' : 'Ver zona en Google Maps'}
            </Button>
          )}
          {directionsUrl && (
            <Button
              variant="outline"
              render={<a href={directionsUrl} target="_blank" rel="noreferrer" />}
            >
              <Navigation data-icon="inline-start" />
              Cómo llegar
            </Button>
          )}
          {coordinates && isExact && (
            <Button
              type="button"
              variant="ghost"
              onClick={async () => {
                await navigator.clipboard.writeText(
                  `${coordinates.latitude}, ${coordinates.longitude}`,
                );
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2_000);
              }}
            >
              {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
              {copied ? 'Coordenadas copiadas' : 'Copiar coordenadas'}
            </Button>
          )}
        </div>
      )}
      {coordinates && !isExact && (
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          El marcador orienta sobre una zona; no representa una dirección exacta. Confirma los
          detalles con el contacto antes de desplazarte.
        </p>
      )}
    </section>
  );
}
