'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock3,
  ExternalLink,
  Flag,
  LockKeyhole,
  MapPin,
  MessageSquareText,
  Phone,
  ShieldAlert,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import type { PublicationDetail as PublicationDetailType } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { labelFor, relativeDate } from '@/lib/labels';
import { resolvedPublicationLabel, supportsCommunitySignals } from '@/lib/publication-status';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Field, FieldLabel } from '@/components/ui/field';
import { SensitiveImage } from '@/components/sensitive-image';

const PublicationLocation = dynamic(
  () => import('@/components/publication-location').then((module) => module.PublicationLocation),
  {
    ssr: false,
    loading: () => <Skeleton className="mt-8 h-96 w-full rounded-xl" />,
  },
);

type Note = { id: string; body: string; createdAt: string; author: { publicAlias: string } };
type Contact = {
  name: string;
  phone: string;
  allowsWhatsapp: boolean;
  protectedLocation: {
    address?: string | null;
    directions?: string | null;
    googleMapsUrl?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    locationSource?: 'GOOGLE_LINK' | 'MANUAL_PIN' | 'MUNICIPALITY_CENTROID' | null;
    locationPrecision?: 'EXACT' | 'APPROXIMATE' | 'MUNICIPALITY' | null;
  } | null;
};

export function PublicationDetail({ id }: { id: string }) {
  const client = useQueryClient();
  const [contact, setContact] = useState<Contact | null>(null);
  const [message, setMessage] = useState('');
  const publication = useQuery({
    queryKey: ['publication', id],
    queryFn: () => apiFetch<PublicationDetailType>(`/publications/${id}`),
  });
  const notes = useQuery({
    queryKey: ['publication', id, 'notes'],
    queryFn: () => apiFetch<Note[]>(`/publications/${id}/notes`),
    enabled: Boolean(publication.data),
  });
  const contactMutation = useMutation({
    mutationFn: () => apiFetch<Contact>(`/publications/${id}/contact`),
    onSuccess: setContact,
    onError: (e: Error) => setMessage(e.message),
  });
  const signal = useMutation({
    mutationFn: (value: 'CURRENT' | 'OUTDATED') =>
      apiFetch(`/publications/${id}/signal/me`, { method: 'PUT', body: JSON.stringify({ value }) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['publication', id] }),
    onError: (e: Error) => setMessage(e.message),
  });
  const noteMutation = useMutation({
    mutationFn: (body: string) =>
      apiFetch(`/publications/${id}/notes`, { method: 'POST', body: JSON.stringify({ body }) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['publication', id, 'notes'] }),
    onError: (e: Error) => setMessage(e.message),
  });
  const reportMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/publications/${id}/reports`, {
        method: 'POST',
        body: JSON.stringify({
          reason: 'OTHER',
          details: 'Revisión solicitada desde la publicación.',
        }),
      }),
    onSuccess: () => setMessage('Recibimos tu reporte. Gracias por cuidar la red.'),
    onError: (e: Error) => setMessage(e.message),
  });
  if (publication.isPending)
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-12">
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  if (publication.isError)
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">No pudimos abrir esta publicación</h1>
        <p className="mt-3 text-muted-foreground">
          Puede haber sido archivada o el servicio no está disponible.
        </p>
        <Button className="mt-6" variant="outline" render={<Link href="/buscar" />}>
          Volver a buscar
        </Button>
      </div>
    );
  const item = publication.data;
  const acceptsCommunitySignals = supportsCommunitySignals(item.kind);
  const subtype = item.case
    ? `${labelFor(item.case.subjectType)} ${labelFor(item.case.caseType).toLowerCase()}`
    : item.aid
      ? `${labelFor(item.aid.direction)} ${labelFor(item.aid.category).toLowerCase()}`
      : labelFor(item.resource?.resourceType);
  const protectedLocation = contact?.protectedLocation;
  const latitude = item.latitude ?? protectedLocation?.latitude ?? null;
  const longitude = item.longitude ?? protectedLocation?.longitude ?? null;
  const locationCoordinates =
    latitude != null && longitude != null ? { latitude, longitude } : null;
  const locationAddress = item.address ?? protectedLocation?.address;
  const locationDirections = item.directions ?? protectedLocation?.directions;
  const locationGoogleMapsUrl = item.googleMapsUrl ?? protectedLocation?.googleMapsUrl;
  const locationPrecision = item.locationPrecision ?? protectedLocation?.locationPrecision ?? null;
  const hasVisibleLocation = Boolean(
    locationCoordinates || locationAddress || locationDirections || locationGoogleMapsUrl,
  );
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="grid gap-7 lg:grid-cols-[1fr_320px]">
        <article>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{subtype}</Badge>
            {acceptsCommunitySignals && item.possibleOutdated && (
              <Badge variant="outline" className="text-amber-800">
                <ShieldAlert /> Puede estar desactualizada
              </Badge>
            )}
            {item.lifecycle === 'RESOLVED' && (
              <Badge>
                <CheckCircle2 /> {resolvedPublicationLabel(item)}
              </Badge>
            )}
          </div>
          <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
            {item.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" />
              {item.municipalityName}, {item.departmentName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-4" />
              Actualizada {relativeDate(item.lastActivityAt)}
            </span>
          </div>
          {item.media?.length > 0 && (
            <div className="mt-7 flex flex-col gap-3">
              {item.media.map(
                (media, index) =>
                  media.url && (
                    <SensitiveImage
                      key={media.id}
                      src={media.url}
                      alt={media.altText}
                      isSensitive={media.isSensitive}
                      className="aspect-[4/3] w-full rounded-xl"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      sizes="(max-width: 1024px) 100vw, 640px"
                    />
                  ),
              )}
            </div>
          )}
          <div className="prose-content mt-8">
            <h2>Resumen</h2>
            <p>{item.summary}</p>
            {item.case && (
              <>
                <h3>Descripción detallada</h3>
                <p>{item.case.description}</p>
              </>
            )}
            {item.aid && (
              <>
                <h3>Disponibilidad</h3>
                <p>{item.aid.availability}</p>
              </>
            )}
            {item.resource && (
              <>
                <h3>Horario</h3>
                <p>{item.resource.openingHours}</p>
                {item.resource.requirements && (
                  <p>
                    <strong>Requisitos:</strong> {item.resource.requirements}
                  </p>
                )}
              </>
            )}
          </div>
          {hasVisibleLocation && (
            <PublicationLocation
              coordinates={locationCoordinates}
              precision={locationPrecision}
              neighborhood={item.neighborhood}
              address={locationAddress}
              directions={locationDirections}
              googleMapsUrl={locationGoogleMapsUrl}
            />
          )}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquareText className="size-5" /> Notas de la comunidad
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Aportes breves, sin teléfonos, correos ni enlaces.
              </p>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  noteMutation.mutate(String(form.get('body') ?? ''));
                  event.currentTarget.reset();
                }}
                className="flex flex-col gap-3"
              >
                <Field>
                  <FieldLabel htmlFor="community-note">Nueva nota</FieldLabel>
                  <Textarea
                    id="community-note"
                    name="body"
                    required
                    minLength={2}
                    maxLength={500}
                    placeholder="Comparte una actualización verificable..."
                  />
                </Field>
                <Button
                  type="submit"
                  variant="outline"
                  className="self-end"
                  disabled={noteMutation.isPending}
                >
                  {noteMutation.isPending && <Spinner data-icon="inline-start" />}
                  Publicar nota
                </Button>
              </form>
              <div className="mt-6 space-y-4">
                {notes.data?.map((note) => (
                  <div key={note.id} className="border-t pt-4">
                    <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                      <span>{note.author.publicAlias}</span>
                      <span>{relativeDate(note.createdAt)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-6">{note.body}</p>
                  </div>
                ))}
                {notes.data?.length === 0 && (
                  <p className="text-sm text-muted-foreground">Aún no hay notas.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </article>
        <aside className="space-y-4 lg:sticky lg:top-32 lg:h-fit">
          <Card>
            <CardHeader>
              <CardTitle>Contacto protegido</CardTitle>
              <p className="text-sm leading-6 text-muted-foreground">
                Inicia sesión para ver el contacto y, cuando aplica, la ubicación exacta.
              </p>
            </CardHeader>
            <CardContent>
              {contact ? (
                <div className="space-y-3">
                  <p className="font-bold">{contact.name}</p>
                  <Button className="w-full" render={<a href={`tel:${contact.phone}`} />}>
                    <Phone /> {contact.phone}
                  </Button>
                  {contact.allowsWhatsapp && (
                    <Button
                      variant="outline"
                      className="w-full"
                      render={
                        <a
                          href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                        />
                      }
                    >
                      Abrir WhatsApp <ExternalLink />
                    </Button>
                  )}
                  {contact.protectedLocation && (
                    <div className="rounded-xl bg-muted p-3 text-sm leading-6">
                      <strong>Ubicación:</strong>
                      <br />
                      {contact.protectedLocation.address ||
                        contact.protectedLocation.directions ||
                        'Consulta los detalles con el contacto.'}
                    </div>
                  )}
                </div>
              ) : (
                <Button
                  className="w-full"
                  onClick={() => contactMutation.mutate()}
                  disabled={contactMutation.isPending}
                >
                  {contactMutation.isPending ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <LockKeyhole data-icon="inline-start" />
                  )}
                  Ver contacto
                </Button>
              )}
            </CardContent>
          </Card>
          {acceptsCommunitySignals && (
            <Card>
              <CardHeader>
                <CardTitle>¿La información sigue vigente?</CardTitle>
                <CardDescription>
                  Las señales de las últimas 24 horas orientan a otras personas.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => signal.mutate('CURRENT')}
                  aria-label={`Marcar como vigente. ${item.signalCounts.current} ${item.signalCounts.current === 1 ? 'voto positivo' : 'votos positivos'}`}
                >
                  <ThumbsUp data-icon="inline-start" /> Vigente
                  <Badge variant="secondary" className="ml-auto">
                    {item.signalCounts.current}
                  </Badge>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => signal.mutate('OUTDATED')}
                  aria-label={`Marcar como desactualizada. ${item.signalCounts.outdated} ${item.signalCounts.outdated === 1 ? 'voto negativo' : 'votos negativos'}`}
                >
                  <ThumbsDown data-icon="inline-start" /> No vigente
                  <Badge variant="secondary" className="ml-auto">
                    {item.signalCounts.outdated}
                  </Badge>
                </Button>
              </CardContent>
            </Card>
          )}
          <Dialog>
            <DialogTrigger
              render={<Button variant="ghost" className="w-full text-muted-foreground" />}
            >
              <Flag /> Reportar publicación
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Reportar publicación</DialogTitle>
                <DialogDescription>
                  Solicita revisión si detectas fraude, riesgo de privacidad, acoso o información
                  duplicada.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="destructive"
                  disabled={reportMutation.isPending}
                  onClick={() => reportMutation.mutate()}
                >
                  {reportMutation.isPending && <Spinner data-icon="inline-start" />}
                  Enviar reporte
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          {message && (
            <p role="status" className="rounded-xl bg-muted p-3 text-sm">
              {message}
              {message.toLowerCase().includes('autoriz') && (
                <>
                  {' '}
                  <Link
                    href={`/ingresar?next=/publicaciones/${id}`}
                    className="font-semibold underline"
                  >
                    Ingresar
                  </Link>
                </>
              )}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
