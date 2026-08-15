'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type * as GeoJSON from 'geojson';
import {
  ExternalLink,
  List,
  ListFilter,
  LocateFixed,
  Map as MapIcon,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  aidCategories,
  colombiaDepartments,
  resourceTypes,
  type MapPublication,
} from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { labelFor, relativeDate } from '@/lib/labels';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  Map,
  MapClusterLayer,
  MapControls,
  MapPopup,
  useMap,
  type MapViewport,
} from '@/components/ui/map';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { FilterSelect } from '@/components/filter-select';
import { SensitiveImage } from '@/components/sensitive-image';
import { cn } from '@/lib/utils';

type Bounds = {
  minLatitude: number;
  minLongitude: number;
  maxLatitude: number;
  maxLongitude: number;
};

type MapFilters = {
  kind: string;
  subjectType: string;
  caseType: string;
  aidDirection: string;
  aidCategory: string;
  resourceType: string;
  departmentCode: string;
};

const colombiaBounds: Bounds = {
  minLatitude: -4.4,
  minLongitude: -79.2,
  maxLatitude: 13.6,
  maxLongitude: -66.8,
};

const emptyFilters: MapFilters = {
  kind: '',
  subjectType: '',
  caseType: '',
  aidDirection: '',
  aidCategory: '',
  resourceType: '',
  departmentCode: '',
};

function mapQueryString(bounds: Bounds, filters: MapFilters) {
  const params = new URLSearchParams();
  Object.entries(bounds).forEach(([key, value]) => params.set(key, String(value)));
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return params.toString();
}

function subtypeFor(item: MapPublication) {
  if (item.case) {
    return `${labelFor(item.case.subjectType)} ${labelFor(item.case.caseType).toLowerCase()}`;
  }
  if (item.aid) {
    return `${labelFor(item.aid.direction)} ${labelFor(item.aid.category).toLowerCase()}`;
  }
  return labelFor(item.resource?.resourceType ?? item.kind);
}

export function MapExplorer() {
  const [draftFilters, setDraftFilters] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [bounds, setBounds] = useState(colombiaBounds);
  const [pendingBounds, setPendingBounds] = useState(colombiaBounds);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'LIST' | 'MAP'>('MAP');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [fitFilteredResults, setFitFilteredResults] = useState(false);
  const [viewport, setViewport] = useState<Partial<MapViewport>>({
    center: [-74.2973, 4.5709],
    zoom: 4.6,
    bearing: 0,
    pitch: 0,
  });
  const queryString = useMemo(() => mapQueryString(bounds, filters), [bounds, filters]);
  const query = useQuery({
    queryKey: ['publication-map', queryString],
    queryFn: () => apiFetch<MapPublication[]>(`/publications/map?${queryString}`),
    placeholderData: keepPreviousData,
  });
  const selected = query.data?.find((item) => item.id === selectedId) ?? null;
  const hasPendingArea = JSON.stringify(bounds) !== JSON.stringify(pendingBounds);
  const activeFilterCount = Object.values(filters).filter(Boolean).length;
  const points = useMemo<GeoJSON.FeatureCollection<GeoJSON.Point, { id: string }>>(
    () => ({
      type: 'FeatureCollection',
      features: (query.data ?? []).map((item) => ({
        type: 'Feature',
        id: item.id,
        properties: { id: item.id },
        geometry: { type: 'Point', coordinates: [item.longitude, item.latitude] },
      })),
    }),
    [query.data],
  );

  const updateFilter = (key: keyof MapFilters) => (value: string) => {
    setDraftFilters((current) => {
      const next = { ...current, [key]: value };
      if (key === 'kind') {
        next.subjectType = '';
        next.caseType = '';
        next.aidDirection = '';
        next.aidCategory = '';
        next.resourceType = '';
      }
      return next;
    });
  };

  const applyFilters = (event: React.FormEvent) => {
    event.preventDefault();
    setFilters(draftFilters);
    setSelectedId(null);
    setFitFilteredResults(true);
    setFiltersOpen(false);
  };

  const resetFilters = () => {
    setDraftFilters(emptyFilters);
    setFilters(emptyFilters);
    setSelectedId(null);
    setFitFilteredResults(true);
  };

  const finishFilteredResultsFit = useCallback((nextBounds?: Bounds) => {
    setFitFilteredResults(false);
    if (nextBounds) {
      setBounds(nextBounds);
      setPendingBounds(nextBounds);
    }
  }, []);

  const initializeBounds = useCallback((nextBounds: Bounds) => {
    setBounds(nextBounds);
    setPendingBounds(nextBounds);
  }, []);

  const focusItem = (item: MapPublication) => {
    setSelectedId(item.id);
    setViewport((current) => ({
      ...current,
      center: [item.longitude, item.latitude],
      zoom: Math.max(current.zoom ?? 4.6, 13),
    }));
    setMobileView('MAP');
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm" role="status" aria-live="polite">
          {query.isPending
            ? 'Consultando esta zona…'
            : query.isError
              ? 'No pudimos consultar el mapa'
              : `${query.data.length} punto${query.data.length === 1 ? '' : 's'} visible${query.data.length === 1 ? '' : 's'}`}
        </p>
        <div className="flex items-center gap-2">
          <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
            <SheetTrigger render={<Button variant="outline" />}>
              <ListFilter data-icon="inline-start" />
              Filtros{activeFilterCount ? ` (${activeFilterCount})` : ''}
            </SheetTrigger>
            <SheetContent side="right" className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Filtrar el mapa</SheetTitle>
                <SheetDescription>
                  Muestra solo los puntos relevantes para tu búsqueda.
                </SheetDescription>
              </SheetHeader>
              <MapFilterForm
                className="px-4 pb-6"
                filters={draftFilters}
                update={updateFilter}
                onSubmit={applyFilters}
                onReset={resetFilters}
              />
            </SheetContent>
          </Sheet>
          <ToggleGroup
            value={[mobileView]}
            onValueChange={(values) => values[0] && setMobileView(values[0] as 'LIST' | 'MAP')}
            variant="outline"
            spacing={1}
            aria-label="Vista del mapa"
            className="grid grid-cols-2 lg:hidden"
          >
            <ToggleGroupItem
              value="LIST"
              aria-label="Ver lista"
              className="h-11 px-3 data-pressed:bg-primary data-pressed:text-primary-foreground"
            >
              <List /> Lista
            </ToggleGroupItem>
            <ToggleGroupItem
              value="MAP"
              aria-label="Ver mapa"
              className="h-11 px-3 data-pressed:bg-primary data-pressed:text-primary-foreground"
            >
              <MapIcon /> Mapa
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      <div className="border-border bg-card overflow-hidden rounded-xl border lg:grid lg:min-h-[620px] lg:grid-cols-[360px_1fr]">
        <aside
          aria-label="Resultados del mapa"
          className={cn(
            'max-h-[70dvh] overflow-y-auto lg:block lg:max-h-[760px] lg:border-r',
            mobileView === 'MAP' && 'hidden',
          )}
        >
          <div className="border-border bg-card sticky top-0 z-10 hidden border-b p-4 lg:block">
            <MapFilterForm
              compact
              filters={draftFilters}
              update={updateFilter}
              onSubmit={applyFilters}
              onReset={resetFilters}
            />
          </div>
          <MapResults
            items={query.data ?? []}
            pending={query.isPending}
            error={query.isError}
            selectedId={selectedId}
            onSelect={focusItem}
            onRetry={() => query.refetch()}
          />
        </aside>

        <div
          className={cn(
            'relative h-[68dvh] min-h-[500px] lg:block lg:h-auto lg:min-h-[620px]',
            mobileView === 'LIST' && 'hidden',
          )}
        >
          <Map
            ariaLabel="Mapa comunitario de publicaciones"
            viewport={viewport}
            onViewportChange={setViewport}
            cooperativeGestures
            minZoom={3}
            maxZoom={18}
            keyboard
          >
            <MapControls showZoom showLocate position="top-right" />
            <MapBoundsReporter onInitialChange={initializeBounds} onChange={setPendingBounds} />
            <MapResultsFitter
              items={query.data ?? []}
              enabled={fitFilteredResults && !query.isFetching}
              onFit={finishFilteredResultsFit}
            />
            <MapClusterLayer
              data={points}
              clusterMaxZoom={13}
              clusterRadius={48}
              clusterColors={['#73805f', '#596b42', '#39472b']}
              clusterThresholds={[8, 30]}
              pointColor="#596b42"
              onPointClick={(feature) => setSelectedId(feature.properties?.id ?? null)}
            />
            {selected && (
              <MapPopup
                longitude={selected.longitude}
                latitude={selected.latitude}
                closeButton
                onClose={() => setSelectedId(null)}
                offset={18}
                className="w-72 rounded-xl p-4 pr-12"
              >
                <p className="text-muted-foreground text-xs">{subtypeFor(selected)}</p>
                <p className="mt-1 font-bold leading-5">{selected.title}</p>
                <p className="text-muted-foreground mt-2 text-xs">
                  {selected.municipalityName}, {selected.departmentName}
                </p>
                <Link
                  href={`/publicaciones/${selected.id}`}
                  className={cn(buttonVariants({ size: 'sm' }), 'mt-3 w-full')}
                >
                  Ver publicación <ExternalLink data-icon="inline-end" />
                </Link>
              </MapPopup>
            )}
          </Map>
          {hasPendingArea && (
            <Button
              className="absolute top-3 left-1/2 z-20 -translate-x-1/2 shadow-md"
              onClick={() => {
                setBounds(pendingBounds);
                setSelectedId(null);
              }}
            >
              <Search data-icon="inline-start" />
              Buscar en esta zona
            </Button>
          )}
          <p className="bg-background/92 text-muted-foreground absolute bottom-3 left-3 z-10 max-w-xs rounded-lg px-3 py-2 text-xs shadow-sm">
            <LocateFixed className="mr-1 inline size-3.5" aria-hidden="true" />
            Los puntos pueden ser aproximados. Verifica la publicación antes de desplazarte.
          </p>
        </div>
      </div>
    </div>
  );
}

function MapFilterForm({
  filters,
  update,
  onSubmit,
  onReset,
  compact = false,
  className,
}: {
  filters: MapFilters;
  update: (key: keyof MapFilters) => (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  onReset: () => void;
  compact?: boolean;
  className?: string;
}) {
  return (
    <form onSubmit={onSubmit} className={className}>
      <FieldGroup className={cn('gap-4', compact && 'gap-3')}>
        <Field>
          <FieldLabel htmlFor={compact ? 'map-kind-desktop' : 'map-kind-sheet'}>
            Tipo de publicación
          </FieldLabel>
          <FilterSelect
            id={compact ? 'map-kind-desktop' : 'map-kind-sheet'}
            value={filters.kind}
            onChange={update('kind')}
            label="Todos los tipos"
            options={[
              { value: 'CASE', label: 'Personas y mascotas' },
              { value: 'AID', label: 'Ayudas' },
              { value: 'RESOURCE', label: 'Lugares de apoyo' },
            ]}
          />
        </Field>
        {filters.kind === 'CASE' && (
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor={`${compact ? 'desktop' : 'sheet'}-map-subject`}>
                Buscas
              </FieldLabel>
              <FilterSelect
                id={`${compact ? 'desktop' : 'sheet'}-map-subject`}
                value={filters.subjectType}
                onChange={update('subjectType')}
                label="Cualquiera"
                options={[
                  { value: 'PERSON', label: 'Persona' },
                  { value: 'PET', label: 'Mascota' },
                ]}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${compact ? 'desktop' : 'sheet'}-map-case`}>Estado</FieldLabel>
              <FilterSelect
                id={`${compact ? 'desktop' : 'sheet'}-map-case`}
                value={filters.caseType}
                onChange={update('caseType')}
                label="Cualquiera"
                options={[
                  { value: 'MISSING', label: 'Desaparecida' },
                  { value: 'FOUND', label: 'Encontrada' },
                ]}
              />
            </Field>
          </div>
        )}
        {filters.kind === 'AID' && (
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor={`${compact ? 'desktop' : 'sheet'}-map-aid-direction`}>
                Acción
              </FieldLabel>
              <FilterSelect
                id={`${compact ? 'desktop' : 'sheet'}-map-aid-direction`}
                value={filters.aidDirection}
                onChange={update('aidDirection')}
                label="Todas"
                options={[
                  { value: 'OFFER', label: 'Ofrece' },
                  { value: 'REQUEST', label: 'Solicita' },
                ]}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${compact ? 'desktop' : 'sheet'}-map-aid-category`}>
                Categoría
              </FieldLabel>
              <FilterSelect
                id={`${compact ? 'desktop' : 'sheet'}-map-aid-category`}
                value={filters.aidCategory}
                onChange={update('aidCategory')}
                label="Todas"
                options={aidCategories.map((value) => ({ value, label: labelFor(value) }))}
              />
            </Field>
          </div>
        )}
        {filters.kind === 'RESOURCE' && (
          <Field>
            <FieldLabel htmlFor={`${compact ? 'desktop' : 'sheet'}-map-resource`}>
              Tipo de lugar
            </FieldLabel>
            <FilterSelect
              id={`${compact ? 'desktop' : 'sheet'}-map-resource`}
              value={filters.resourceType}
              onChange={update('resourceType')}
              label="Todos los lugares"
              options={resourceTypes.map((value) => ({ value, label: labelFor(value) }))}
            />
          </Field>
        )}
        <Field>
          <FieldLabel htmlFor={compact ? 'desktop-map-department' : 'sheet-map-department'}>
            Departamento
          </FieldLabel>
          <FilterSelect
            id={compact ? 'desktop-map-department' : 'sheet-map-department'}
            value={filters.departmentCode}
            onChange={update('departmentCode')}
            label="Todo Colombia"
            options={colombiaDepartments.map((department) => ({
              value: department.code,
              label: department.name,
            }))}
          />
        </Field>
      </FieldGroup>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button type="submit" size={compact ? 'sm' : 'default'}>
          <Search data-icon="inline-start" /> Aplicar
        </Button>
        <Button type="button" variant="ghost" size={compact ? 'sm' : 'default'} onClick={onReset}>
          <RotateCcw data-icon="inline-start" /> Limpiar
        </Button>
      </div>
    </form>
  );
}

function MapResults({
  items,
  pending,
  error,
  selectedId,
  onSelect,
  onRetry,
}: {
  items: MapPublication[];
  pending: boolean;
  error: boolean;
  selectedId: string | null;
  onSelect: (item: MapPublication) => void;
  onRetry: () => void;
}) {
  if (pending) {
    return (
      <div className="space-y-3 p-4" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 w-full rounded-xl" />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <Empty className="m-4 border">
        <EmptyHeader>
          <EmptyTitle>No pudimos cargar esta zona</EmptyTitle>
          <EmptyDescription>Revisa tu conexión e intenta de nuevo.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={onRetry}>
            Reintentar
          </Button>
        </EmptyContent>
      </Empty>
    );
  }
  if (!items.length) {
    return (
      <Empty className="m-4 border">
        <EmptyHeader>
          <EmptyTitle>No hay puntos visibles aquí</EmptyTitle>
          <EmptyDescription>Mueve el mapa, amplía la zona o cambia los filtros.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <div className="divide-border divide-y">
      {items.map((item) => (
        <article key={item.id} className={cn('p-4', selectedId === item.id && 'bg-secondary/55')}>
          <div className="flex gap-3">
            {item.coverImage?.url && (
              <SensitiveImage
                src={item.coverImage.url}
                alt={item.coverImage.altText}
                isSensitive={item.coverImage.isSensitive}
                className="size-20 shrink-0 rounded-lg"
                sizes="80px"
                compact
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-muted-foreground text-xs">{subtypeFor(item)}</p>
              <h2 className="mt-1 line-clamp-2 text-sm font-bold leading-5">{item.title}</h2>
              <p className="text-muted-foreground mt-2 text-xs">
                {item.municipalityName} · {relativeDate(item.updatedAt)}
              </p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="outline" className="flex-1" onClick={() => onSelect(item)}>
              <MapIcon data-icon="inline-start" /> Ver en mapa
            </Button>
            <Button size="sm" variant="ghost" render={<Link href={`/publicaciones/${item.id}`} />}>
              Detalle
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}

function MapResultsFitter({
  items,
  enabled,
  onFit,
}: {
  items: MapPublication[];
  enabled: boolean;
  onFit: (bounds?: Bounds) => void;
}) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!enabled || !map || !isLoaded) return;
    if (!items.length) {
      onFit();
      return;
    }

    const completeFit = () => {
      const current = map.getBounds();
      onFit({
        minLatitude: Number(current.getSouth().toFixed(5)),
        minLongitude: Number(current.getWest().toFixed(5)),
        maxLatitude: Number(current.getNorth().toFixed(5)),
        maxLongitude: Number(current.getEast().toFixed(5)),
      });
    };
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650;
    const longitudes = items.map((item) => item.longitude);
    const latitudes = items.map((item) => item.latitude);
    const west = Math.min(...longitudes);
    const east = Math.max(...longitudes);
    const south = Math.min(...latitudes);
    const north = Math.max(...latitudes);

    map.once('moveend', completeFit);
    if (west === east && south === north) {
      map.easeTo({ center: [west, south], zoom: Math.max(map.getZoom(), 13), duration });
    } else {
      map.fitBounds(
        [
          [west, south],
          [east, north],
        ],
        { padding: 72, maxZoom: 14, duration },
      );
    }

    return () => {
      map.off('moveend', completeFit);
    };
  }, [enabled, isLoaded, items, map, onFit]);

  return null;
}

function MapBoundsReporter({
  onInitialChange,
  onChange,
}: {
  onInitialChange: (bounds: Bounds) => void;
  onChange: (bounds: Bounds) => void;
}) {
  const { map, isLoaded } = useMap();
  const hasReportedInitialBounds = useRef(false);

  useEffect(() => {
    if (!map || !isLoaded) return;
    const report = () => {
      const current = map.getBounds();
      const nextBounds = {
        minLatitude: Number(current.getSouth().toFixed(5)),
        minLongitude: Number(current.getWest().toFixed(5)),
        maxLatitude: Number(current.getNorth().toFixed(5)),
        maxLongitude: Number(current.getEast().toFixed(5)),
      };

      if (!hasReportedInitialBounds.current) {
        hasReportedInitialBounds.current = true;
        onInitialChange(nextBounds);
        return;
      }

      onChange(nextBounds);
    };
    report();
    map.on('moveend', report);
    return () => {
      map.off('moveend', report);
    };
  }, [isLoaded, map, onChange, onInitialChange]);

  return null;
}
