'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

type QueueItem = {
  id: string;
  title: string;
  summary: string;
  reports: Array<{ id: string; reason: string; details?: string | null }>;
  author: { publicAlias: string };
};
export function ModerationQueue() {
  const client = useQueryClient();
  const queue = useQuery({
    queryKey: ['moderation-queue'],
    queryFn: () => apiFetch<QueueItem[]>('/moderation/queue'),
  });
  const action = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'HIDE' | 'RESTORE' }) =>
      apiFetch(`/moderation/publications/${id}/${action === 'HIDE' ? 'hide' : 'restore'}`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Revisión manual de moderación' }),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['moderation-queue'] }),
  });
  if (queue.isPending) return <p className="text-muted-foreground">Cargando cola...</p>;
  if (queue.isError)
    return (
      <div className="rounded-2xl border border-dashed p-8">
        <p className="font-bold">No tienes acceso a moderación o el servicio no está disponible.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Los roles se validan exclusivamente en el backend.
        </p>
      </div>
    );
  if (!queue.data.length)
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center">
        <ShieldCheck className="mx-auto size-7 text-primary" />
        <p className="mt-3 font-bold">La cola está al día.</p>
      </div>
    );
  return (
    <div className="space-y-4">
      {queue.data.map((item) => (
        <Card key={item.id}>
          <CardHeader>
            <CardTitle>{item.title}</CardTitle>
            <p className="text-sm text-muted-foreground">
              Por {item.author.publicAlias} · {item.reports.length} reporte(s)
            </p>
          </CardHeader>
          <CardContent>
            <p>{item.summary}</p>
            <ul className="mt-4 list-disc pl-5 text-sm text-muted-foreground">
              {item.reports.map((report) => (
                <li key={report.id}>
                  {report.reason}
                  {report.details ? `: ${report.details}` : ''}
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="gap-2">
            <Button
              variant="destructive"
              onClick={() => action.mutate({ id: item.id, action: 'HIDE' })}
            >
              <EyeOff /> Ocultar
            </Button>
            <Button
              variant="outline"
              onClick={() => action.mutate({ id: item.id, action: 'RESTORE' })}
            >
              <Eye /> Mantener visible
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
