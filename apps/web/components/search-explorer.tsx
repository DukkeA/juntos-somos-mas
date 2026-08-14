'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ListFilter, Plus, RotateCcw, Search } from 'lucide-react';
import type { PaginatedResponse, PublicationSummary } from '@juntos/shared';
import { colombiaDepartments } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FilterSelect } from '@/components/filter-select';
import { PublicationCard } from '@/components/publication-card';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

type Filters = {
  q: string;
  kind: string;
  subjectType: string;
  caseType: string;
  aidDirection: string;
  departmentCode: string;
};

const emptyFilters: Filters = {
  q: '',
  kind: '',
  subjectType: '',
  caseType: '',
  aidDirection: '',
  departmentCode: '',
};

function FilterFields({
  draft,
  update,
  idPrefix,
}: {
  draft: Filters;
  update: (key: keyof Filters) => (value: string) => void;
  idPrefix: string;
}) {
  return (
    <FieldGroup className="gap-4">
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-query`}>Palabra o nombre</FieldLabel>
        <Input
          id={`${idPrefix}-query`}
          value={draft.q}
          onChange={(event) => update('q')(event.target.value)}
          placeholder="Ej. Laura, perro café..."
          className="bg-background"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-kind`}>Tipo de publicación</FieldLabel>
        <FilterSelect
          id={`${idPrefix}-kind`}
          value={draft.kind}
          onChange={update('kind')}
          label="Todos los tipos"
          options={[
            { value: 'CASE', label: 'Personas y mascotas' },
            { value: 'AID', label: 'Ayudas' },
            { value: 'RESOURCE', label: 'Lugares de apoyo' },
          ]}
        />
      </Field>
      {draft.kind === 'CASE' && (
        <>
          <Field>
            <FieldLabel htmlFor={`${idPrefix}-subject`}>Buscas</FieldLabel>
            <FilterSelect
              id={`${idPrefix}-subject`}
              value={draft.subjectType}
              onChange={update('subjectType')}
              label="Persona o mascota"
              options={[
                { value: 'PERSON', label: 'Persona' },
                { value: 'PET', label: 'Mascota' },
              ]}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${idPrefix}-case`}>Situación</FieldLabel>
            <FilterSelect
              id={`${idPrefix}-case`}
              value={draft.caseType}
              onChange={update('caseType')}
              label="Cualquiera"
              options={[
                { value: 'MISSING', label: 'Desaparecida' },
                { value: 'FOUND', label: 'Encontrada' },
              ]}
            />
          </Field>
        </>
      )}
      {draft.kind === 'AID' && (
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-aid-direction`}>Dirección de la ayuda</FieldLabel>
          <FilterSelect
            id={`${idPrefix}-aid-direction`}
            value={draft.aidDirection}
            onChange={update('aidDirection')}
            label="Ofertas y solicitudes"
            options={[
              { value: 'OFFER', label: 'Ofrece ayuda' },
              { value: 'REQUEST', label: 'Solicita ayuda' },
            ]}
          />
        </Field>
      )}
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-department`}>Departamento</FieldLabel>
        <FilterSelect
          id={`${idPrefix}-department`}
          value={draft.departmentCode}
          onChange={update('departmentCode')}
          label="Todo Colombia"
          options={colombiaDepartments.map((department) => ({
            value: department.code,
            label: department.name,
          }))}
        />
      </Field>
    </FieldGroup>
  );
}

export function SearchExplorer({ initial }: { initial: Partial<Filters> }) {
  const router = useRouter();
  const pathname = usePathname();
  const initialFilters = { ...emptyFilters, ...initial };
  const [draft, setDraft] = useState<Filters>(initialFilters);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const queryString = useMemo(() => {
    const params = new URLSearchParams({ pageSize: '24' });
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [filters]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;
  const query = useQuery({
    queryKey: ['publications', queryString],
    queryFn: () => apiFetch<PaginatedResponse<PublicationSummary>>(`/publications?${queryString}`),
  });

  const update = (key: keyof Filters) => (value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const apply = (next: Filters) => {
    setFilters(next);
    const params = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const reset = () => {
    setDraft(emptyFilters);
    apply(emptyFilters);
  };

  const submitFilters = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    apply(draft);
    setFiltersOpen(false);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="hidden h-fit rounded-xl border bg-card p-5 lg:sticky lg:top-32 lg:block">
        <div className="flex items-center gap-2 font-bold">
          <ListFilter className="size-4" aria-hidden="true" />
          Filtrar resultados
        </div>
        <form className="mt-5" onSubmit={submitFilters}>
          <FilterFields draft={draft} update={update} idPrefix="desktop-filter" />
          <div className="mt-5 grid gap-2">
            <Button type="submit">
              <Search data-icon="inline-start" />
              Aplicar filtros
            </Button>
            <Button type="button" variant="ghost" onClick={reset}>
              <RotateCcw data-icon="inline-start" />
              Limpiar
            </Button>
          </div>
        </form>
      </aside>

      <section aria-labelledby="search-results-heading">
        <h2 id="search-results-heading" className="sr-only">
          Resultados de búsqueda
        </h2>

        <form className="mb-3 flex gap-2 lg:hidden" onSubmit={submitFilters} role="search">
          <Field orientation="horizontal" className="gap-2">
            <FieldLabel htmlFor="mobile-search" className="sr-only">
              Palabra o nombre
            </FieldLabel>
            <Input
              id="mobile-search"
              type="search"
              value={draft.q}
              onChange={(event) => update('q')(event.target.value)}
              placeholder="Nombre, lugar o ayuda"
            />
            <Button type="submit" size="icon" aria-label="Buscar">
              <Search />
            </Button>
          </Field>
        </form>

        <div className="mb-5 flex min-h-11 items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
            {query.isPending
              ? 'Consultando información...'
              : query.isError
                ? 'Sin resultados disponibles'
                : `${query.data.total} resultado${query.data.total === 1 ? '' : 's'}`}
          </p>

          <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
            <SheetTrigger
              render={<Button variant="outline" className="lg:hidden" aria-label="Abrir filtros" />}
            >
              <ListFilter data-icon="inline-start" />
              Filtros{activeFilterCount ? ` (${activeFilterCount})` : ''}
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[90dvh] overflow-y-auto rounded-t-xl">
              <SheetHeader>
                <SheetTitle>Filtrar resultados</SheetTitle>
                <SheetDescription>Ajusta solo los datos que ayuden a precisar.</SheetDescription>
              </SheetHeader>
              <form className="px-4 pb-6" onSubmit={submitFilters}>
                <FilterFields draft={draft} update={update} idPrefix="sheet-filter" />
                <div className="sticky bottom-0 mt-6 grid gap-2 border-t bg-popover pt-4 sm:grid-cols-2">
                  <Button type="submit">
                    <Search data-icon="inline-start" />
                    Ver resultados
                  </Button>
                  <Button type="button" variant="ghost" onClick={reset}>
                    <RotateCcw data-icon="inline-start" />
                    Limpiar
                  </Button>
                </div>
              </form>
            </SheetContent>
          </Sheet>
        </div>

        {query.isPending ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-56 rounded-xl" />
            ))}
          </div>
        ) : query.isError ? (
          <Empty className="border sm:p-10">
            <EmptyHeader>
              <EmptyTitle>No pudimos consultar la red</EmptyTitle>
              <EmptyDescription>Revisa tu conexión e intenta de nuevo.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => query.refetch()}>
                Reintentar
              </Button>
            </EmptyContent>
          </Empty>
        ) : !query.data.items.length ? (
          <Empty className="border sm:p-10">
            <EmptyHeader>
              <EmptyTitle>No encontramos coincidencias</EmptyTitle>
              <EmptyDescription>
                Amplía la búsqueda o comparte la información que falta.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="sm:flex-row">
              {activeFilterCount > 0 && (
                <Button variant="outline" onClick={reset}>
                  <RotateCcw data-icon="inline-start" />
                  Limpiar filtros
                </Button>
              )}
              <Button render={<Link href="/publicar" />}>
                <Plus data-icon="inline-start" />
                Crear publicación
              </Button>
            </EmptyContent>
          </Empty>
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
