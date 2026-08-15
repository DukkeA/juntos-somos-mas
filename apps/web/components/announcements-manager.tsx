'use client';

import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Megaphone, Send } from 'lucide-react';
import {
  createAnnouncementSchema,
  type AnnouncementSummary,
  type CreateAnnouncementInput,
} from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { DateTimePicker } from '@/components/date-time-picker';
import { DeleteConfirmation } from '@/components/delete-confirmation';
import { ImageAttachmentPicker, type ImageAttachment } from '@/components/image-attachment-picker';
import { SensitiveImage } from '@/components/sensitive-image';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim();

const statusLabels = {
  DRAFT: 'Borrador',
  PUBLISHED: 'Publicado',
  ARCHIVED: 'Archivado',
} as const;

export function AnnouncementsManager() {
  const client = useQueryClient();
  const [status, setStatus] = useState('DRAFT');
  const [startsAt, setStartsAt] = useState<Date>(() => new Date());
  const [endsAt, setEndsAt] = useState<Date>();
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const announcements = useQuery({
    queryKey: ['announcements-manage'],
    queryFn: () => apiFetch<AnnouncementSummary[]>('/announcements/manage'),
  });
  const create = useMutation({
    mutationFn: async (input: CreateAnnouncementInput) => {
      const announcement = await apiFetch<AnnouncementSummary>('/announcements', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      const image = images[0];
      if (!image) return { announcement, imageError: null };
      try {
        const body = new FormData();
        body.append('file', image.file);
        body.append('altText', image.altText);
        body.append('isSensitive', String(image.isSensitive));
        const updated = await apiFetch<AnnouncementSummary>(
          `/announcements/${announcement.id}/image`,
          { method: 'POST', body },
        );
        return { announcement: updated, imageError: null };
      } catch (error) {
        return {
          announcement,
          imageError: error instanceof Error ? error.message : 'No pudimos subir la imagen.',
        };
      }
    },
    onSuccess: ({ imageError }) => {
      void client.invalidateQueries({ queryKey: ['announcements-manage'] });
      void client.invalidateQueries({ queryKey: ['announcements'] });
      setImages([]);
      setMessage(
        imageError
          ? `El anuncio se creó, pero la imagen falló: ${imageError}`
          : 'Anuncio guardado correctamente.',
      );
    },
    onError: (error: Error) => {
      setErrors([error.message]);
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
    },
  });
  const action = useMutation({
    mutationFn: ({ id, nextStatus }: { id: string; nextStatus?: string }) =>
      nextStatus
        ? apiFetch(`/announcements/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: nextStatus }),
          })
        : apiFetch(`/announcements/${id}`, { method: 'DELETE' }),
    onMutate: () => {
      setErrors([]);
      setMessage('');
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['announcements-manage'] });
      void client.invalidateQueries({ queryKey: ['announcements'] });
      setMessage('El anuncio se actualizó correctamente.');
    },
    onError: (error: Error) => {
      setErrors([error.message]);
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
    },
  });

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors([]);
    setMessage('');
    const form = new FormData(event.currentTarget);
    if (!startsAt) {
      setErrors(['Selecciona cuándo debe comenzar a mostrarse.']);
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }
    const parsed = createAnnouncementSchema.safeParse({
      title: text(form, 'title'),
      body: text(form, 'body'),
      linkUrl: text(form, 'linkUrl'),
      linkLabel: text(form, 'linkLabel'),
      status,
      position: Number(text(form, 'position') || 0),
      startsAt: startsAt.toISOString(),
      endsAt: endsAt?.toISOString() ?? '',
    });
    if (!parsed.success) {
      setErrors([...new Set(parsed.error.issues.map((issue) => issue.message))].slice(0, 6));
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }
    create.mutate(parsed.data);
  };

  if (announcements.isError) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>No tienes acceso al panel editorial</EmptyTitle>
          <EmptyDescription>
            Solo moderadores y administradores pueden gestionar anuncios.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <form onSubmit={submit} className="rounded-2xl border bg-card p-5 sm:p-7">
        <FieldSet>
          <FieldLegend>Crear anuncio</FieldLegend>
          <FieldDescription>
            Se mostrará en el inicio únicamente si está publicado y dentro de sus fechas de
            vigencia.
          </FieldDescription>
          <FieldGroup className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="announcement-title">Título</FieldLabel>
              <Input id="announcement-title" name="title" required minLength={5} maxLength={120} />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="announcement-body">Mensaje</FieldLabel>
              <Textarea
                id="announcement-body"
                name="body"
                required
                minLength={10}
                maxLength={500}
                rows={4}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="announcement-link">Enlace opcional</FieldLabel>
              <Input id="announcement-link" name="linkUrl" type="url" maxLength={500} />
            </Field>
            <Field>
              <FieldLabel htmlFor="announcement-link-label">Texto del enlace</FieldLabel>
              <Input id="announcement-link-label" name="linkLabel" maxLength={60} />
            </Field>
            <Field>
              <FieldLabel>Estado inicial</FieldLabel>
              <ToggleGroup
                value={[status]}
                onValueChange={(values) => values[0] && setStatus(values[0])}
                variant="outline"
                spacing={2}
                aria-label="Estado inicial del anuncio"
                className="grid w-full grid-cols-2"
              >
                <ToggleGroupItem value="DRAFT" className="h-11 w-full">
                  Borrador
                </ToggleGroupItem>
                <ToggleGroupItem value="PUBLISHED" className="h-11 w-full">
                  Publicado
                </ToggleGroupItem>
              </ToggleGroup>
            </Field>
            <Field>
              <FieldLabel htmlFor="announcement-position">Prioridad</FieldLabel>
              <Input
                id="announcement-position"
                name="position"
                type="number"
                min={0}
                max={100}
                defaultValue={0}
              />
              <FieldDescription>
                0 aparece primero; los números mayores van después.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="announcement-start">Mostrar desde</FieldLabel>
              <DateTimePicker
                id="announcement-start"
                value={startsAt}
                onChange={(value) => value && setStartsAt(value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="announcement-end">Mostrar hasta</FieldLabel>
              <DateTimePicker
                id="announcement-end"
                value={endsAt}
                onChange={setEndsAt}
                placeholder="Sin fecha de cierre"
              />
              <FieldDescription>Déjalo vacío si no tiene fecha de cierre.</FieldDescription>
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel>Imagen opcional</FieldLabel>
              <ImageAttachmentPicker value={images} onChange={setImages} maxFiles={1} />
            </Field>
          </FieldGroup>
        </FieldSet>
        {errors.length > 0 && (
          <FieldError ref={errorSummaryRef} tabIndex={-1} role="alert" className="mt-5">
            <p className="mb-2 font-semibold">Revisa la información del anuncio:</p>
            <ul className="list-disc pl-5">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </FieldError>
        )}
        {message && (
          <Alert role="status" className="mt-5">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" className="mt-6" disabled={create.isPending}>
          {create.isPending ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <Megaphone data-icon="inline-start" />
          )}
          Guardar anuncio
        </Button>
      </form>

      <section aria-labelledby="managed-announcements-title">
        <h2 id="managed-announcements-title" className="text-xl font-bold">
          Anuncios existentes
        </h2>
        {announcements.isPending ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        ) : announcements.data?.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {announcements.data.map((announcement) => (
              <Card key={announcement.id} className="overflow-hidden">
                {announcement.image?.url && (
                  <SensitiveImage
                    src={announcement.image.url}
                    alt={announcement.image.altText}
                    isSensitive={announcement.image.isSensitive}
                    className="aspect-[16/9] rounded-none border-b"
                  />
                )}
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant={announcement.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                      {statusLabels[announcement.status]}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Prioridad {announcement.position}
                    </span>
                  </div>
                  <CardTitle className="mt-2 text-lg">{announcement.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                    {announcement.body}
                  </p>
                </CardContent>
                <CardFooter className="mt-auto flex-wrap gap-2">
                  {announcement.status !== 'PUBLISHED' && (
                    <Button
                      size="sm"
                      disabled={action.isPending}
                      onClick={() =>
                        action.mutate({ id: announcement.id, nextStatus: 'PUBLISHED' })
                      }
                    >
                      <Send data-icon="inline-start" /> Publicar
                    </Button>
                  )}
                  {announcement.status === 'PUBLISHED' && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={action.isPending}
                      onClick={() => action.mutate({ id: announcement.id, nextStatus: 'DRAFT' })}
                    >
                      Pasar a borrador
                    </Button>
                  )}
                  {announcement.status !== 'ARCHIVED' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={action.isPending}
                      onClick={() => action.mutate({ id: announcement.id, nextStatus: 'ARCHIVED' })}
                    >
                      <Archive data-icon="inline-start" /> Archivar
                    </Button>
                  )}
                  <DeleteConfirmation
                    title="¿Eliminar este anuncio?"
                    description="El anuncio y su imagen se eliminarán de forma permanente. Esta acción no se puede deshacer."
                    pending={action.isPending}
                    onConfirm={() => action.mutate({ id: announcement.id })}
                  />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            Aún no hay anuncios creados.
          </div>
        )}
      </section>
    </div>
  );
}
