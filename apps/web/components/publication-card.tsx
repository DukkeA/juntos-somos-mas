import Link from 'next/link';
import { Clock3, MapPin, ShieldAlert } from 'lucide-react';
import type { PublicationSummary } from '@juntos/shared';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { labelFor, relativeDate } from '@/lib/labels';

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
    <Link
      href={`/publicaciones/${item.id}`}
      className="group block rounded-[var(--radius)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
    >
      <Card className="h-full transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{descriptor(item)}</Badge>
            {item.possibleOutdated && (
              <Badge variant="outline" className="text-amber-800">
                <ShieldAlert /> Puede estar desactualizada
              </Badge>
            )}
          </div>
          <CardTitle className="mt-2 text-lg font-bold leading-snug">{item.title}</CardTitle>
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
    </Link>
  );
}
