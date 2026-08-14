import Link from 'next/link';
import { Clock3, MapPin, ShieldAlert } from 'lucide-react';
import type { PublicationSummary } from '@juntos/shared';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { labelFor, relativeDate } from '@/lib/labels';
import { SensitiveImage } from '@/components/sensitive-image';

function descriptor(item: PublicationSummary) {
  if (item.case)
    return `${labelFor(item.case.subjectType)} ${labelFor(item.case.caseType).toLowerCase()}`;
  if (item.aid)
    return `${labelFor(item.aid.direction)} ${labelFor(item.aid.category).toLowerCase()}`;
  if (item.resource) return labelFor(item.resource.resourceType);
  return labelFor(item.kind);
}

export function PublicationCard({ item }: { item: PublicationSummary }) {
  return (
    <Card className="group relative h-full overflow-hidden pt-0 pb-(--card-spacing) transition-shadow duration-200 hover:shadow-md">
      {item.coverImage?.url && (
        <SensitiveImage
          src={item.coverImage.url}
          alt={item.coverImage.altText}
          isSensitive={item.coverImage.isSensitive}
          className="aspect-[4/3] rounded-none border-b"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      )}
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{descriptor(item)}</Badge>
          {item.possibleOutdated && (
            <Badge variant="outline" className="text-amber-800">
              <ShieldAlert /> Puede estar desactualizada
            </Badge>
          )}
        </div>
        <CardTitle className="mt-2 text-lg font-bold leading-snug">
          <Link
            href={`/publicaciones/${item.id}`}
            className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
          >
            {item.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="line-clamp-3 leading-6 text-muted-foreground">{item.summary}</p>
      </CardContent>
      <CardFooter className="mt-auto flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-3.5" />
          {item.municipalityName}, {item.departmentName}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="size-3.5" />
          Actualizada {relativeDate(item.lastActivityAt)}
        </span>
      </CardFooter>
    </Card>
  );
}
