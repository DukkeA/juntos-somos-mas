'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import type { PublicationDetail } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { LocationMapPicker, type PublicationLocationPoint } from '@/components/location-map-picker';

export function EditPublicationForm({ id }: { id: string }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [locationPoint, setLocationPoint] = useState<PublicationLocationPoint | null | undefined>(
    undefined,
  );
  const query = useQuery({
    queryKey: ['publication', id],
    queryFn: () => apiFetch<PublicationDetail>(`/publications/${id}`),
  });
  const mutation = useMutation({
    mutationFn: (payload: object) =>
      apiFetch(`/publications/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    onSuccess: () => router.push(`/publicaciones/${id}`),
    onError: (e: Error) => setError(e.message),
  });
  if (query.isPending) return <Skeleton className="h-96 rounded-xl" />;
  if (query.isError)
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>No pudimos cargar la publicación</EmptyTitle>
          <EmptyDescription>Vuelve a intentarlo en unos minutos.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  const item = query.data;
  const initialLocationPoint: PublicationLocationPoint | null =
    item.latitude != null &&
    item.longitude != null &&
    item.locationSource != null &&
    item.locationPrecision != null
      ? {
          latitude: item.latitude,
          longitude: item.longitude,
          source: item.locationSource,
          precision: item.locationPrecision,
        }
      : null;
  const selectedLocationPoint = locationPoint === undefined ? initialLocationPoint : locationPoint;
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        mutation.mutate({
          title: String(form.get('title')),
          summary: String(form.get('summary')),
          location: {
            neighborhood: String(form.get('neighborhood')),
            address: String(form.get('address')),
            directions: String(form.get('directions')),
            googleMapsUrl: String(form.get('googleMapsUrl')),
            latitude: selectedLocationPoint?.latitude ?? null,
            longitude: selectedLocationPoint?.longitude ?? null,
            source: selectedLocationPoint?.source ?? null,
            precision: selectedLocationPoint?.precision ?? null,
          },
        });
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="title">Título</FieldLabel>
          <Input
            id="title"
            name="title"
            defaultValue={item.title}
            minLength={5}
            maxLength={120}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="summary">Resumen para los resultados</FieldLabel>
          <Textarea
            id="summary"
            name="summary"
            defaultValue={item.summary}
            minLength={10}
            maxLength={1000}
            required
            rows={6}
          />
          <FieldDescription>
            Este texto aparece en las tarjetas y ayuda a decidir si abrir la publicación.
          </FieldDescription>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="neighborhood">Barrio o sector</FieldLabel>
            <Input id="neighborhood" name="neighborhood" defaultValue={item.neighborhood ?? ''} />
          </Field>
          <Field>
            <FieldLabel htmlFor="address">Dirección</FieldLabel>
            <Input id="address" name="address" defaultValue={item.address ?? ''} />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="directions">Indicaciones</FieldLabel>
          <Textarea
            id="directions"
            name="directions"
            defaultValue={
              (item as PublicationDetail & { directions?: string | null }).directions ?? ''
            }
            rows={3}
          />
        </Field>
        <LocationMapPicker
          value={selectedLocationPoint}
          onChange={setLocationPoint}
          defaultGoogleMapsUrl={item.googleMapsUrl ?? ''}
          privacyMessage={
            item.kind === 'RESOURCE'
              ? 'En lugares de apoyo, un punto exacto facilita la llegada y puede aparecer en el mapa público.'
              : selectedLocationPoint?.precision === 'EXACT'
                ? 'Los puntos exactos no aparecen en el mapa público general.'
                : 'Prefiere una referencia aproximada si el punto exacto puede poner a alguien en riesgo.'
          }
        />
      </FieldGroup>
      {error && <FieldError>{error}</FieldError>}
      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={mutation.isPending}>
          {mutation.isPending && <Spinner data-icon="inline-start" />}
          Guardar cambios
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
