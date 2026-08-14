'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, CheckCircle2, Loader2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import type { PublicationSummary } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { labelFor, relativeDate } from '@/lib/labels';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { SensitiveImage } from '@/components/sensitive-image';

export function MyPublications() {
  const client = useQueryClient();
  const [sensitiveUploads, setSensitiveUploads] = useState<Record<string, boolean>>({});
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
    onSuccess: () => client.invalidateQueries({ queryKey: ['my-publications'] }),
  });
  const upload = useMutation({
    mutationFn: ({ id, body }: { id: string; body: FormData }) =>
      apiFetch(`/publications/${id}/media`, { method: 'POST', body }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['my-publications'] }),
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
      <div className="rounded-xl border border-dashed p-8 text-center">
        <p className="font-bold">No pudimos cargar tus publicaciones.</p>
        <Button className="mt-4" variant="outline" onClick={() => query.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  if (!query.data.length)
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <p className="font-bold">Aún no has publicado información.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Comparte una búsqueda, una ayuda o un lugar de apoyo.
        </p>
        <Button className="mt-5" render={<Link href="/publicar" />}>
          <Plus /> Crear publicación
        </Button>
      </div>
    );
  return (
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
                    ? 'Resuelta'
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
            <form
              className="mt-4 flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                form.set('isSensitive', String(Boolean(sensitiveUploads[item.id])));
                upload.mutate({ id: item.id, body: form });
                event.currentTarget.reset();
                setSensitiveUploads((current) => ({ ...current, [item.id]: false }));
              }}
            >
              <Input name="file" type="file" accept="image/jpeg,image/png,image/webp" required />
              <input type="hidden" name="altText" value={`Imagen de ${item.title}`} />
              <Button type="submit" size="icon" variant="outline" aria-label="Subir imagen">
                <Upload />
              </Button>
            </form>
            <label className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <Checkbox
                checked={Boolean(sensitiveUploads[item.id])}
                onCheckedChange={(checked) =>
                  setSensitiveUploads((current) => ({
                    ...current,
                    [item.id]: checked === true,
                  }))
                }
              />
              Difuminar esta imagen por contenido sensible
            </label>
          </CardContent>
          <CardFooter className="mt-auto flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              render={<Link href={`/publicaciones/${item.id}/editar`} />}
            >
              <Pencil /> Editar
            </Button>
            {item.lifecycle === 'ACTIVE' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => action.mutate({ id: item.id, type: 'RESOLVED' })}
              >
                <CheckCircle2 /> Marcar resuelta
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => action.mutate({ id: item.id, type: 'ARCHIVED' })}
            >
              <Archive /> Archivar
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                if (window.confirm('¿Eliminar esta publicación? Esta acción no se puede deshacer.'))
                  action.mutate({ id: item.id, type: 'DELETE' });
              }}
            >
              <Trash2 /> Eliminar
            </Button>
            {(action.isPending || upload.isPending) && <Loader2 className="size-4 animate-spin" />}
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
