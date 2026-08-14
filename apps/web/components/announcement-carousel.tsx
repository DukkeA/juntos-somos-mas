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
            {announcements.data.map((announcement) => (
              <CarouselItem key={announcement.id}>
                <article className="grid min-h-64 overflow-hidden rounded-2xl border bg-card shadow-sm md:grid-cols-[0.9fr_1.1fr]">
                  {announcement.image?.url ? (
                    <SensitiveImage
                      src={announcement.image.url}
                      alt={announcement.image.altText}
                      isSensitive={announcement.image.isSensitive}
                      className="min-h-56 rounded-none border-b md:min-h-full md:border-r md:border-b-0"
                      sizes="(max-width: 768px) 100vw, 45vw"
                    />
                  ) : (
                    <div className="grid min-h-40 place-content-center border-b bg-primary/8 text-primary md:min-h-full md:border-r md:border-b-0">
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
              <CarouselPrevious className="inset-y-auto! right-14 bottom-4 left-auto! z-10 bg-background/95" />
              <CarouselNext className="inset-y-auto! right-4! bottom-4 z-10 bg-background/95" />
            </>
          )}
        </Carousel>
      </div>
    </section>
  );
}
