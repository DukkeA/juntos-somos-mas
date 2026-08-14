'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { PublicationDetail } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';

export function EditPublicationForm({ id }: { id: string }) {
  const router = useRouter();
  const [error, setError] = useState('');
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
  if (query.isPending) return <Skeleton className="h-96 rounded-2xl" />;
  if (query.isError) return <p role="alert">No pudimos cargar la publicación.</p>;
  const item = query.data;
  return (
    <form
      className="space-y-6"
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
            className="h-10 rounded-xl"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="summary">Descripción</FieldLabel>
          <Textarea
            id="summary"
            name="summary"
            defaultValue={item.summary}
            minLength={10}
            maxLength={1000}
            required
            rows={6}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="neighborhood">Barrio o sector</FieldLabel>
            <Input
              id="neighborhood"
              name="neighborhood"
              defaultValue={item.neighborhood ?? ''}
              className="h-10 rounded-xl"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="address">Dirección</FieldLabel>
            <Input
              id="address"
              name="address"
              defaultValue={item.address ?? ''}
              className="h-10 rounded-xl"
            />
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
        <Field>
          <FieldLabel htmlFor="googleMapsUrl">Enlace de Google Maps</FieldLabel>
          <Input
            id="googleMapsUrl"
            name="googleMapsUrl"
            type="url"
            defaultValue={item.googleMapsUrl ?? ''}
            className="h-10 rounded-xl"
          />
        </Field>
      </FieldGroup>
      {error && <FieldError>{error}</FieldError>}
      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="animate-spin" />}Guardar cambios
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
