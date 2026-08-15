'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, CheckCircle2, Pencil, Plus } from 'lucide-react';
import type { PublicationSummary } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { labelFor, relativeDate } from '@/lib/labels';
import { resolvedPublicationLabel, resolvePublicationActionLabel } from '@/lib/publication-status';
import { DeleteConfirmation } from '@/components/delete-confirmation';
import { ImageAttachmentPicker, type ImageAttachment } from '@/components/image-attachment-picker';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { Field, FieldLabel } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { SensitiveImage } from '@/components/sensitive-image';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function MyPublications() {
  const client = useQueryClient();
  const [feedback, setFeedback] = useState<{ tone: 'status' | 'error'; text: string } | null>(null);
  const [pendingUploads, setPendingUploads] = useState<Record<string, ImageAttachment[]>>({});
  const query = useQuery({
    queryKey: ['my-publications'],
    queryFn: () => apiFetch<PublicationSummary[]>('/publications/me'),
  });
  const action = useMutation({
    mutationFn: ({ id, type }: { id: string; type: 'RESOLVED' | 'ARCHIVED' | 'DELETE' }) =>
      type === 'DELETE'
        ? apiFetch(`/publications/${id}`, { method: 'DELETE' })
        : apiFetch(`/publications/${id}/${type === 'RESOLVED' ? 'resolve' : 'archive'}`, {
            method: 'POST',
          }),
    onMutate: () => setFeedback(null),
    onSuccess: (_, variables) => {
      void client.invalidateQueries({ queryKey: ['my-publications'] });
      setFeedback({
        tone: 'status',
        text:
          variables.type === 'DELETE'
            ? 'La publicación se eliminó.'
            : variables.type === 'RESOLVED'
              ? 'La publicación se marcó como resuelta.'
              : 'La publicación se archivó.',
      });
    },
    onError: (error: Error) => setFeedback({ tone: 'error', text: error.message }),
  });
  const upload = useMutation({
    mutationFn: ({ id, body }: { id: string; body: FormData }) =>
      apiFetch(`/publications/${id}/media`, { method: 'POST', body }),
    onMutate: () => setFeedback(null),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['my-publications'] });
      setFeedback({ tone: 'status', text: 'La imagen se subió correctamente.' });
    },
    onError: (error: Error) => setFeedback({ tone: 'error', text: error.message }),
  });
  if (query.isPending)
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-52 rounded-xl" />
        ))}
      </div>
    );
  if (query.isError)
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>No pudimos cargar tus publicaciones</EmptyTitle>
          <EmptyDescription>Revisa tu conexión e inténtalo de nuevo.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={() => query.refetch()}>
            Reintentar
          </Button>
        </EmptyContent>
      </Empty>
    );
  if (!query.data.length)
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>Aún no has publicado información</EmptyTitle>
          <EmptyDescription>Comparte una búsqueda, una ayuda o un lugar de apoyo.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button render={<Link href="/publicar" />}>
            <Plus data-icon="inline-start" /> Crear publicación
          </Button>
        </EmptyContent>
      </Empty>
    );
  return (
    <div className="space-y-4">
      {feedback && (
        <Alert
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          variant={feedback.tone === 'error' ? 'destructive' : 'default'}
        >
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {query.data.map((item) => (
          <Card key={item.id} className="overflow-hidden">
            {item.coverImage?.url && (
              <SensitiveImage
                src={item.coverImage.url}
                alt={item.coverImage.altText}
                isSensitive={item.coverImage.isSensitive}
                className="aspect-[16/9] rounded-none border-b"
              />
            )}
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <Badge variant="secondary">{labelFor(item.kind)}</Badge>
                <Badge variant="outline">
                  {item.lifecycle === 'ACTIVE'
                    ? 'Activa'
                    : item.lifecycle === 'RESOLVED'
                      ? resolvedPublicationLabel(item)
                      : 'Archivada'}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-lg font-bold">
                <Link href={`/publicaciones/${item.id}`} className="hover:underline">
                  {item.title}
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{item.summary}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                Actualizada {relativeDate(item.lastActivityAt)}
              </p>
              <Field className="mt-5">
                <FieldLabel>Añadir una imagen</FieldLabel>
                <ImageAttachmentPicker
                  value={pendingUploads[item.id] ?? []}
                  onChange={(images) =>
                    setPendingUploads((current) => ({ ...current, [item.id]: images }))
                  }
                  maxFiles={1}
                />
                {(pendingUploads[item.id]?.length ?? 0) > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={upload.isPending && upload.variables?.id === item.id}
                    onClick={() => {
                      const image = pendingUploads[item.id]?.[0];
                      if (!image) return;
                      const body = new FormData();
                      body.append('file', image.file);
                      body.append('altText', image.altText || `Imagen de ${item.title}`);
                      body.append('isSensitive', String(image.isSensitive));
                      upload.mutate(
                        { id: item.id, body },
                        {
                          onSuccess: () =>
                            setPendingUploads((current) => ({ ...current, [item.id]: [] })),
                        },
                      );
                    }}
                  >
                    {upload.isPending && <Spinner data-icon="inline-start" />}
                    Subir imagen
                  </Button>
                )}
              </Field>
            </CardContent>
            <CardFooter className="mt-auto flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={action.isPending && action.variables?.id === item.id}
                render={<Link href={`/publicaciones/${item.id}/editar`} />}
              >
                <Pencil data-icon="inline-start" /> Editar
              </Button>
              {item.lifecycle === 'ACTIVE' && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={action.isPending && action.variables?.id === item.id}
                  onClick={() => action.mutate({ id: item.id, type: 'RESOLVED' })}
                >
                  <CheckCircle2 data-icon="inline-start" /> {resolvePublicationActionLabel(item)}
                </Button>
              )}
              {item.lifecycle !== 'ARCHIVED' && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={action.isPending && action.variables?.id === item.id}
                  onClick={() => action.mutate({ id: item.id, type: 'ARCHIVED' })}
                >
                  <Archive data-icon="inline-start" /> Archivar
                </Button>
              )}
              <DeleteConfirmation
                title="¿Eliminar esta publicación?"
                description="La publicación y sus imágenes se eliminarán de forma permanente. Esta acción no se puede deshacer."
                pending={action.isPending}
                onConfirm={() => action.mutate({ id: item.id, type: 'DELETE' })}
              />
              {action.isPending && action.variables?.id === item.id && <Spinner />}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
