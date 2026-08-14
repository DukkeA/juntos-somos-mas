'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Megaphone } from 'lucide-react';
import type { AnnouncementSummary } from '@juntos/shared';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { SensitiveImage } from '@/components/sensitive-image';

export function AnnouncementCarousel() {
  const announcements = useQuery({
    queryKey: ['announcements'],
    queryFn: () => apiFetch<AnnouncementSummary[]>('/announcements'),
    staleTime: 60_000,
  });

  if (!announcements.data?.length) return null;
  const multiple = announcements.data.length > 1;

  return (
    <section className="border-b bg-muted/30" aria-labelledby="announcements-title">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-4 flex items-center gap-2">
          <Megaphone className="size-5 text-primary" aria-hidden="true" />
          <h2 id="announcements-title" className="text-sm font-bold tracking-wide uppercase">
            Información importante
          </h2>
        </div>
        <Carousel opts={{ align: 'start', loop: multiple }} aria-label="Noticias y alertas">
          <CarouselContent>
            {announcements.data.map((announcement, index) => (
              <CarouselItem key={announcement.id}>
                <article className="grid overflow-hidden rounded-2xl border bg-card shadow-sm md:min-h-[30rem] md:grid-cols-[1.05fr_0.95fr]">
                  {announcement.image?.url ? (
                    <SensitiveImage
                      src={announcement.image.url}
                      alt={announcement.image.altText}
                      isSensitive={announcement.image.isSensitive}
                      className="aspect-[4/3] rounded-none border-b md:aspect-auto md:min-h-full md:border-r md:border-b-0"
                      imageClassName="object-contain"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      sizes="(max-width: 768px) 100vw, 52vw"
                    />
                  ) : (
                    <div className="grid aspect-[4/3] place-content-center border-b bg-primary/8 text-primary md:aspect-auto md:min-h-full md:border-r md:border-b-0">
                      <Megaphone className="size-10" aria-hidden="true" />
                    </div>
                  )}
                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                    <h3 className="max-w-2xl text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">
                      {announcement.title}
                    </h3>
                    <p className="mt-3 max-w-2xl text-pretty leading-7 text-muted-foreground">
                      {announcement.body}
                    </p>
                    {announcement.linkUrl && (
                      <div className="mt-6">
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
            <>
              <CarouselPrevious
                aria-label="Anuncio anterior"
                className="left-3! bg-background/95 shadow-md sm:left-5!"
              />
              <CarouselNext
                aria-label="Anuncio siguiente"
                className="right-3! bg-background/95 shadow-md sm:right-5!"
              />
            </>
          )}
        </Carousel>
      </div>
    </section>
  );
}
