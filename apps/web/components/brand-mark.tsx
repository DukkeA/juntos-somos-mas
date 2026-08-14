import { HeartHandshake } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BrandMark({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-xs">
        <HeartHandshake aria-hidden="true" className="size-5" />
      </span>
      {!compact && (
        <span className="leading-none max-[380px]:hidden">
          <span className="block text-sm font-extrabold tracking-tight">Juntos somos más</span>
          <span className="mt-1 hidden text-[10px] font-medium text-muted-foreground sm:block">
            Red de emergencia
          </span>
        </span>
      )}
    </span>
  );
}
