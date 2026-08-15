'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function SensitiveImage({
  src,
  alt,
  isSensitive,
  className,
  imageClassName,
  loading = 'lazy',
  sizes = '(max-width: 768px) 100vw, 50vw',
  compact = false,
  priority = false,
}: {
  src: string;
  alt: string;
  isSensitive: boolean;
  className?: string;
  imageClassName?: string;
  loading?: 'eager' | 'lazy';
  sizes?: string;
  compact?: boolean;
  priority?: boolean;
}) {
  const [revealed, setRevealed] = useState(false);
  const concealed = isSensitive && !revealed;

  return (
    <div className={cn('relative overflow-hidden bg-muted', className)}>
      <Image
        src={src}
        alt={concealed ? 'Contenido sensible oculto' : alt}
        fill
        loading={priority ? undefined : loading}
        priority={priority}
        sizes={sizes}
        unoptimized
        className={cn(
          'object-cover transition duration-300',
          imageClassName,
          concealed && 'scale-110 blur-2xl',
        )}
      />
      {concealed && (
        <div
          className={cn(
            'absolute inset-0 grid place-content-center bg-foreground/45 text-center text-background backdrop-blur-sm',
            compact ? 'p-1' : 'p-4',
          )}
        >
          <ShieldAlert
            className={cn('mx-auto', compact ? 'size-5' : 'size-6')}
            aria-hidden="true"
          />
          <p className={cn('font-semibold', compact ? 'sr-only' : 'mt-2 text-sm')}>
            Contenido sensible
          </p>
          <Button
            type="button"
            size={compact ? 'icon-sm' : 'sm'}
            variant="secondary"
            className={compact ? 'mt-1' : 'mt-3'}
            aria-label={compact ? 'Mostrar imagen sensible' : undefined}
            onClick={() => setRevealed(true)}
          >
            <Eye />
            {!compact && 'Mostrar imagen'}
          </Button>
        </div>
      )}
      {isSensitive && revealed && (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className={cn('absolute shadow-sm', compact ? 'right-1 bottom-1' : 'right-3 bottom-3')}
          aria-label={compact ? 'Ocultar imagen sensible' : undefined}
          onClick={() => setRevealed(false)}
        >
          <EyeOff />
          {!compact && 'Ocultar'}
        </Button>
      )}
    </div>
  );
}
