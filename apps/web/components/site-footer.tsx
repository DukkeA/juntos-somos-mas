import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-muted/35">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <BrandMark />
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
            Esta información la comparte la comunidad. En una emergencia vital,{' '}
            <a
              href="tel:123"
              className="inline-flex min-h-11 items-center font-semibold text-foreground underline underline-offset-4"
            >
              llama al 123
            </a>{' '}
            y sigue las indicaciones de las autoridades.
          </p>
        </div>
        <div className="flex flex-col items-start text-sm sm:flex-row sm:gap-2">
          <Link href="/seguridad" className="flex min-h-11 items-center px-2 hover:underline">
            Seguridad y privacidad
          </Link>
          <Link href="/acerca" className="flex min-h-11 items-center px-2 hover:underline">
            Acerca de
          </Link>
        </div>
      </div>
    </footer>
  );
}
