import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';
import { SiteNavigation } from '@/components/site-navigation';
import { createClient } from '@/lib/supabase/server';

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/96">
      <div className="border-b bg-secondary/55">
        <div className="mx-auto flex min-h-11 max-w-7xl items-center justify-between gap-3 px-4 text-xs sm:px-6 sm:text-sm">
          <span className="text-muted-foreground">Información comunitaria, no oficial</span>
          <a
            href="tel:123"
            className="flex min-h-11 shrink-0 items-center font-semibold text-foreground underline decoration-primary/50 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
          >
            Emergencia: 123
          </a>
        </div>
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="Ir al inicio" className="shrink-0">
          <BrandMark />
        </Link>
        <SiteNavigation signedIn={Boolean(user)} />
      </div>
    </header>
  );
}
