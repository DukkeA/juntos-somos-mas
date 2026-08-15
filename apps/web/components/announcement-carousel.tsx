'use client';

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import Autoplay from 'embla-carousel-autoplay';
import {
  AlertCircle,
  ArrowUpRight,
  ChevronLeftIcon,
  ChevronRightIcon,
  Megaphone,
} from 'lucide-react';
import type { AnnouncementSummary } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import { Progress } from '@/components/ui/progress';
import { SensitiveImage } from '@/components/sensitive-image';
import { Skeleton } from '@/components/ui/skeleton';

export function AnnouncementCarousel() {
  const [autoplay] = React.useState(() =>
    Autoplay({
      delay: 6_000,
      playOnInit: false,
      stopOnFocusIn: true,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    }),
  );
  const [api, setApi] = React.useState<CarouselApi>();
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageCount, setPageCount] = React.useState(1);
  const announcements = useQuery({
    queryKey: ['announcements'],
    queryFn: () => apiFetch<AnnouncementSummary[]>('/announcements'),
    staleTime: 60_000,
  });

  React.useEffect(() => {
    if (!api) return;

    const updatePagination = () => {
      setPageCount(Math.max(api.scrollSnapList().length, 1));
      setCurrentPage(api.selectedScrollSnap() + 1);
    };

    updatePagination();
    api.on('select', updatePagination);
    api.on('reInit', updatePagination);

    return () => {
      api.off('select', updatePagination);
      api.off('reInit', updatePagination);
    };
  }, [api]);

  React.useEffect(() => {
    if (!api) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncAutoplay = () => {
      if (reducedMotion.matches || pageCount <= 1) {
        autoplay.stop();
        return;
      }

      autoplay.play();
    };

    syncAutoplay();
    reducedMotion.addEventListener('change', syncAutoplay);

    return () => {
      autoplay.stop();
      reducedMotion.removeEventListener('change', syncAutoplay);
    };
  }, [api, autoplay, pageCount]);

  if (announcements.isPending) {
    return (
      <section className="border-b bg-muted/30" aria-labelledby="announcements-loading-title">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="mb-5 flex items-center gap-2">
            <Megaphone className="size-5 text-primary" aria-hidden="true" />
            <h2
              id="announcements-loading-title"
              className="text-sm font-bold tracking-wide uppercase"
            >
              Información importante
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Cargando anuncios">
            <Skeleton className="aspect-[4/5] rounded-2xl" />
            <Skeleton className="hidden aspect-[4/5] rounded-2xl md:block" />
          </div>
        </div>
      </section>
    );
  }

  if (announcements.isError) {
    return (
      <section className="border-b bg-muted/30" aria-labelledby="announcements-error-title">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-col items-start gap-4 rounded-xl border border-dashed p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 text-muted-foreground" aria-hidden="true" />
              <div>
                <h2 id="announcements-error-title" className="font-bold">
                  No pudimos cargar la información importante
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Revisa tu conexión o intenta de nuevo.
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={() => announcements.refetch()}>
              Reintentar
            </Button>
          </div>
        </div>
      </section>
    );
  }

  if (!announcements.data.length) return null;
  const multiple = announcements.data.length > 1;
  const progress = (currentPage / pageCount) * 100;

  return (
    <section className="border-b bg-muted/30" aria-labelledby="announcements-title">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-5 flex items-center gap-2">
          <Megaphone className="size-5 text-primary" aria-hidden="true" />
          <h2 id="announcements-title" className="text-sm font-bold tracking-wide uppercase">
            Información importante
          </h2>
        </div>
        <Carousel
          setApi={setApi}
          plugins={[autoplay]}
          opts={{ align: 'start', loop: multiple, slidesToScroll: 'auto' }}
          aria-label="Noticias y alertas"
        >
          <CarouselContent>
            {announcements.data.map((announcement, index) => (
              <CarouselItem key={announcement.id} className="md:basis-1/2">
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
                  {announcement.image?.url ? (
                    <SensitiveImage
                      src={announcement.image.url}
                      alt={announcement.image.altText}
                      isSensitive={announcement.image.isSensitive}
                      className="aspect-[4/5] rounded-none border-b"
                      loading={index < 2 ? 'eager' : 'lazy'}
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="grid aspect-[4/5] place-content-center border-b bg-primary/8 text-primary">
                      <Megaphone className="size-10" aria-hidden="true" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-balance text-xl font-extrabold tracking-tight sm:text-2xl">
                      {announcement.title}
                    </h3>
                    <p className="mt-3 text-pretty leading-7 text-muted-foreground">
                      {announcement.body}
                    </p>
                    {announcement.linkUrl && (
                      <div className="mt-auto pt-6">
                        <Button
                          variant="outline"
                          render={
                            <a href={announcement.linkUrl} target="_blank" rel="noreferrer" />
                          }
                        >
                          {announcement.linkLabel || 'Más información'} <ArrowUpRight />
                        </Button>
                      </div>
                    )}
                  </div>
                </article>
              </CarouselItem>
            ))}
          </CarouselContent>
          {multiple && (
            <div className="mx-auto mt-6 grid max-w-lg grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => api?.scrollPrev()}
                aria-label="Anuncios anteriores"
              >
                <ChevronLeftIcon />
              </Button>
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="shrink-0 text-sm font-semibold text-muted-foreground tabular-nums"
                  aria-live="polite"
                >
                  <span className="sr-only">
                    Página {currentPage} de {pageCount}
                  </span>
                  <span aria-hidden="true">
                    {currentPage} / {pageCount}
                  </span>
                </span>
                <Progress
                  value={progress}
                  className="min-w-20 flex-1 gap-0"
                  aria-label={`Progreso del carrusel: página ${currentPage} de ${pageCount}`}
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => api?.scrollNext()}
                aria-label="Anuncios siguientes"
              >
                <ChevronRightIcon />
              </Button>
            </div>
          )}
        </Carousel>
      </div>
    </section>
  );
}
