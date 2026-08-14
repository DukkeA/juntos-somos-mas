'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import type { PaginatedResponse, PublicationSummary } from '@juntos/shared';
import { AlertCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { PublicationCard } from '@/components/publication-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

export function LatestPublications() {
  const query = useQuery({
    queryKey: ['publications', 'latest'],
    queryFn: () => apiFetch<PaginatedResponse<PublicationSummary>>('/publications?pageSize=6'),
  });
  if (query.isPending)
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-[32rem] rounded-xl" />
        ))}
      </div>
    );
  if (query.isError)
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center">
        <AlertCircle className="mx-auto size-6 text-muted-foreground" />
        <p className="mt-3 font-medium">Aún no podemos cargar publicaciones.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          El servicio de datos está preparándose. Intenta de nuevo en unos minutos.
        </p>
        <Button variant="outline" className="mt-5" onClick={() => query.refetch()}>
          Reintentar
        </Button>
      </div>
    );
  if (!query.data.items.length)
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center">
        <p className="font-medium">Todavía no hay publicaciones activas.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Puedes ser la primera persona en compartir información útil.
        </p>
        <Button className="mt-5" render={<Link href="/publicar" />}>
          Crear publicación
        </Button>
      </div>
    );
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {query.data.items.map((item) => (
        <PublicationCard key={item.id} item={item} />
      ))}
    </div>
  );
}
