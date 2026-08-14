'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ListFilter, RotateCcw, Search } from 'lucide-react';
import type { PaginatedResponse, PublicationSummary } from '@juntos/shared';
import { colombiaDepartments } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FilterSelect } from '@/components/filter-select';
import { PublicationCard } from '@/components/publication-card';
import { Skeleton } from '@/components/ui/skeleton';

type Filters = {
  q: string;
  kind: string;
  subjectType: string;
  caseType: string;
  aidDirection: string;
  departmentCode: string;
};

export function SearchExplorer({ initial }: { initial: Partial<Filters> }) {
  const [draft, setDraft] = useState<Filters>({
    q: '',
    kind: '',
    subjectType: '',
    caseType: '',
    aidDirection: '',
    departmentCode: '',
    ...initial,
  });
  const [filters, setFilters] = useState(draft);
  const queryString = useMemo(() => {
    const params = new URLSearchParams({ pageSize: '24' });
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [filters]);
  const query = useQuery({
    queryKey: ['publications', queryString],
    queryFn: () => apiFetch<PaginatedResponse<PublicationSummary>>(`/publications?${queryString}`),
  });
  const update = (key: keyof Filters) => (value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const reset = () => {
    const empty = {
      q: '',
      kind: '',
      subjectType: '',
      caseType: '',
      aidDirection: '',
      departmentCode: '',
    };
    setDraft(empty);
    setFilters(empty);
  };
  return (
    <div className="grid gap-7 lg:grid-cols-[280px_1fr]">
      <aside className="h-fit rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
        <div className="flex items-center gap-2 font-bold">
          <ListFilter className="size-4" /> Filtrar resultados
        </div>
        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setFilters(draft);
          }}
        >
          <label className="block text-sm font-medium">
            Palabra o nombre
            <Input
              value={draft.q}
              onChange={(e) => update('q')(e.target.value)}
              placeholder="Ej. Laura, perro café..."
              className="mt-2 h-10 rounded-xl bg-background"
            />
          </label>
          <label className="block text-sm font-medium">
            Tipo
            <FilterSelect
              value={draft.kind}
              onChange={update('kind')}
              label="Todos"
              options={[
                { value: 'CASE', label: 'Personas y mascotas' },
                { value: 'AID', label: 'Ayudas' },
                { value: 'RESOURCE', label: 'Lugares de apoyo' },
              ]}
            />
          </label>
          {draft.kind === 'CASE' && (
            <>
              <label className="block text-sm font-medium">
                Buscas
                <FilterSelect
                  value={draft.subjectType}
                  onChange={update('subjectType')}
                  label="Persona o mascota"
                  options={[
                    { value: 'PERSON', label: 'Persona' },
                    { value: 'PET', label: 'Mascota' },
                  ]}
                />
              </label>
              <label className="block text-sm font-medium">
                Situación
                <FilterSelect
                  value={draft.caseType}
                  onChange={update('caseType')}
                  label="Cualquiera"
                  options={[
                    { value: 'MISSING', label: 'Desaparecida' },
                    { value: 'FOUND', label: 'Encontrada' },
                  ]}
                />
              </label>
            </>
          )}
          {draft.kind === 'AID' && (
            <label className="block text-sm font-medium">
              Dirección
              <FilterSelect
                value={draft.aidDirection}
                onChange={update('aidDirection')}
                label="Ofertas y solicitudes"
                options={[
                  { value: 'OFFER', label: 'Ofrece ayuda' },
                  { value: 'REQUEST', label: 'Solicita ayuda' },
                ]}
              />
            </label>
          )}
          <label className="block text-sm font-medium">
            Departamento
            <FilterSelect
              value={draft.departmentCode}
              onChange={update('departmentCode')}
              label="Todo Colombia"
              options={colombiaDepartments.map((d) => ({ value: d.code, label: d.name }))}
            />
          </label>
          <Button type="submit" className="w-full">
            <Search /> Buscar
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={reset}>
            <RotateCcw /> Limpiar filtros
          </Button>
        </form>
      </aside>
      <section>
        <div className="mb-5 flex min-h-8 items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {query.isPending
              ? 'Consultando información...'
              : query.isError
                ? 'Sin resultados disponibles'
                : `${query.data.total} resultado${query.data.total === 1 ? '' : 's'}`}
          </p>
        </div>
        {query.isPending ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-2xl" />
            ))}
          </div>
        ) : query.isError ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="font-bold">No pudimos consultar la red.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Verifica tu conexión o intenta de nuevo.
            </p>
            <Button variant="outline" className="mt-5" onClick={() => query.refetch()}>
              Reintentar
            </Button>
          </div>
        ) : !query.data.items.length ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="font-bold">No encontramos coincidencias.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Prueba con menos filtros o crea una publicación.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {query.data.items.map((item) => (
              <PublicationCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
