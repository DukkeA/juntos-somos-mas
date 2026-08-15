'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Spinner } from '@/components/ui/spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';

type QueueItem = {
  id: string;
  title: string;
  summary: string;
  reports: Array<{ id: string; reason: string; details?: string | null }>;
  author: { publicAlias: string };
};
export function ModerationQueue() {
  const client = useQueryClient();
  const [feedback, setFeedback] = useState<{ tone: 'status' | 'error'; text: string } | null>(null);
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
    onMutate: () => setFeedback(null),
    onSuccess: (_, variables) => {
      void client.invalidateQueries({ queryKey: ['moderation-queue'] });
      setFeedback({
        tone: 'status',
        text:
          variables.action === 'HIDE'
            ? 'La publicación se ocultó.'
            : 'La publicación permanecerá visible.',
      });
    },
    onError: (error: Error) => setFeedback({ tone: 'error', text: error.message }),
  });
  if (queue.isPending)
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
        <Spinner /> Cargando cola de moderación…
      </div>
    );
  if (queue.isError)
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>No pudimos abrir la cola de moderación</EmptyTitle>
          <EmptyDescription>
            Tu cuenta debe tener permisos de moderación y el servicio debe estar disponible.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  if (!queue.data.length)
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShieldCheck />
          </EmptyMedia>
          <EmptyTitle>La cola está al día</EmptyTitle>
          <EmptyDescription>No hay publicaciones pendientes de revisión.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  return (
    <div className="flex flex-col gap-4">
      {feedback && (
        <Alert
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          variant={feedback.tone === 'error' ? 'destructive' : 'default'}
        >
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}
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
              disabled={action.isPending}
              onClick={() => action.mutate({ id: item.id, action: 'HIDE' })}
            >
              <EyeOff data-icon="inline-start" /> Ocultar
            </Button>
            <Button
              variant="outline"
              disabled={action.isPending}
              onClick={() => action.mutate({ id: item.id, action: 'RESTORE' })}
            >
              <Eye data-icon="inline-start" /> Mantener visible
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
