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
}: {
  src: string;
  alt: string;
  isSensitive: boolean;
  className?: string;
  imageClassName?: string;
  loading?: 'eager' | 'lazy';
  sizes?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const concealed = isSensitive && !revealed;

  return (
    <div className={cn('relative overflow-hidden bg-muted', className)}>
      <Image
        src={src}
        alt={concealed ? 'Contenido sensible oculto' : alt}
        fill
        loading={loading}
        sizes={sizes}
        unoptimized
        className={cn(
          'object-cover transition duration-300',
          imageClassName,
          concealed && 'scale-110 blur-2xl',
        )}
      />
      {concealed && (
        <div className="absolute inset-0 grid place-content-center bg-foreground/45 p-4 text-center text-background backdrop-blur-sm">
          <ShieldAlert className="mx-auto size-6" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold">Contenido sensible</p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="mt-3"
            onClick={() => setRevealed(true)}
          >
            <Eye /> Mostrar imagen
          </Button>
        </div>
      )}
      {isSensitive && revealed && (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="absolute right-3 bottom-3 shadow-sm"
          onClick={() => setRevealed(false)}
        >
          <EyeOff /> Ocultar
        </Button>
      )}
    </div>
  );
}
