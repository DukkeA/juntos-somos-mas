'use client';

import dynamic from 'next/dynamic';
import { useId, useState } from 'react';
import { Link2, MapPin, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  parseGoogleMapsCoordinates,
  roundMapCoordinate,
  type MapCoordinates,
} from '@/lib/map-location';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const LocationMapCanvas = dynamic(
  () => import('@/components/location-map-canvas').then((module) => module.LocationMapCanvas),
  {
    ssr: false,
    loading: () => <Skeleton className="h-80 w-full rounded-xl" />,
  },
);

export type PublicationLocationPoint = MapCoordinates & {
  source: 'GOOGLE_LINK' | 'MANUAL_PIN' | 'MUNICIPALITY_CENTROID';
  precision: 'EXACT' | 'APPROXIMATE' | 'MUNICIPALITY';
};

type LocationMapPickerProps = {
  value: PublicationLocationPoint | null;
  onChange: (value: PublicationLocationPoint | null) => void;
  defaultGoogleMapsUrl?: string;
  privacyMessage: string;
};

type ResolvedLocation = {
  resolvedUrl: string;
  latitude: number | null;
  longitude: number | null;
};

export function LocationMapPicker({
  value,
  onChange,
  defaultGoogleMapsUrl = '',
  privacyMessage,
}: LocationMapPickerProps) {
  const baseId = useId();
  const [latitude, setLatitude] = useState(value ? String(value.latitude) : '');
  const [longitude, setLongitude] = useState(value ? String(value.longitude) : '');
  const [message, setMessage] = useState('');
  const [resolving, setResolving] = useState(false);

  const selectPoint = (
    coordinates: MapCoordinates,
    source: PublicationLocationPoint['source'] = 'MANUAL_PIN',
  ) => {
    const next = {
      latitude: roundMapCoordinate(coordinates.latitude),
      longitude: roundMapCoordinate(coordinates.longitude),
      source,
      precision: value?.precision ?? ('APPROXIMATE' as const),
    };
    setLatitude(String(next.latitude));
    setLongitude(String(next.longitude));
    onChange(next);
    setMessage('Punto guardado. Revisa que no exponga una ubicación sensible.');
  };

  const applyCoordinateInputs = (nextLatitude = latitude, nextLongitude = longitude) => {
    const parsedLatitude = Number(nextLatitude);
    const parsedLongitude = Number(nextLongitude);
    if (
      nextLatitude.trim() &&
      nextLongitude.trim() &&
      parsedLatitude >= -90 &&
      parsedLatitude <= 90 &&
      parsedLongitude >= -180 &&
      parsedLongitude <= 180
    ) {
      selectPoint({ latitude: parsedLatitude, longitude: parsedLongitude });
    }
  };

  const useGoogleMapsLink = async () => {
    const input = document.getElementById(`${baseId}-google-maps-url`) as HTMLInputElement | null;
    const url = input?.value.trim() ?? '';
    if (!url) {
      setMessage('Pega primero un enlace de Google Maps.');
      return;
    }

    const parsed = parseGoogleMapsCoordinates(url);
    if (parsed) {
      selectPoint(parsed, 'GOOGLE_LINK');
      return;
    }

    setResolving(true);
    setMessage('Revisando el enlace…');
    try {
      const resolved = await apiFetch<ResolvedLocation>('/publications/location/resolve', {
        method: 'POST',
        body: JSON.stringify({ url }),
      });
      if (resolved.latitude == null || resolved.longitude == null) {
        setMessage('El enlace es válido, pero no contiene un punto. Selecciónalo en el mapa.');
        return;
      }
      selectPoint({ latitude: resolved.latitude, longitude: resolved.longitude }, 'GOOGLE_LINK');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No pudimos revisar el enlace.');
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="space-y-5">
      <Field>
        <FieldLabel htmlFor={`${baseId}-google-maps-url`}>
          Enlace de Google Maps (opcional)
        </FieldLabel>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id={`${baseId}-google-maps-url`}
            name="googleMapsUrl"
            type="url"
            defaultValue={defaultGoogleMapsUrl}
            placeholder="https://maps.app.goo.gl/…"
          />
          <Button type="button" variant="outline" onClick={useGoogleMapsLink} disabled={resolving}>
            <Link2 data-icon="inline-start" />
            {resolving ? 'Revisando…' : 'Usar enlace'}
          </Button>
        </div>
        <FieldDescription>
          Acepta enlaces completos o cortos. El mapa libre no necesita una clave de Google.
        </FieldDescription>
      </Field>

      <div className="border-border bg-muted/25 overflow-hidden rounded-xl border">
        <LocationMapCanvas
          value={value}
          onChange={(coordinates) => selectPoint(coordinates, 'MANUAL_PIN')}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field>
          <FieldLabel htmlFor={`${baseId}-latitude`}>Latitud</FieldLabel>
          <Input
            id={`${baseId}-latitude`}
            inputMode="decimal"
            value={latitude}
            placeholder="4.711"
            onChange={(event) => {
              setLatitude(event.target.value);
              applyCoordinateInputs(event.target.value, longitude);
            }}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${baseId}-longitude`}>Longitud</FieldLabel>
          <Input
            id={`${baseId}-longitude`}
            inputMode="decimal"
            value={longitude}
            placeholder="-74.0721"
            onChange={(event) => {
              setLongitude(event.target.value);
              applyCoordinateInputs(latitude, event.target.value);
            }}
          />
        </Field>
        <Button
          type="button"
          variant="ghost"
          disabled={!value}
          onClick={() => {
            onChange(null);
            setLatitude('');
            setLongitude('');
            setMessage('Punto eliminado. La publicación conservará el municipio escrito.');
          }}
        >
          <Trash2 data-icon="inline-start" />
          Quitar punto
        </Button>
      </div>

      <Field>
        <FieldLabel>Precisión del punto</FieldLabel>
        <ToggleGroup
          value={[value?.precision ?? 'APPROXIMATE']}
          onValueChange={(values) => {
            const precision = values[0] as PublicationLocationPoint['precision'] | undefined;
            if (value && precision) onChange({ ...value, precision });
          }}
          variant="outline"
          spacing={2}
          aria-label="Precisión de la ubicación"
          className="grid w-full grid-cols-2 sm:max-w-md"
          disabled={!value}
        >
          <ToggleGroupItem value="APPROXIMATE" className="h-11 w-full">
            Aproximada
          </ToggleGroupItem>
          <ToggleGroupItem value="EXACT" className="h-11 w-full">
            Exacta
          </ToggleGroupItem>
        </ToggleGroup>
        <FieldDescription>{privacyMessage}</FieldDescription>
      </Field>

      <p
        className="text-muted-foreground flex min-h-5 items-start gap-2 text-sm"
        aria-live="polite"
      >
        <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {message || 'Haz clic en el mapa, arrastra el pin o escribe las coordenadas.'}
      </p>
    </div>
  );
}
