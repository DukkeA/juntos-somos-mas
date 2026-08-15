import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { BrandMark } from '@/components/brand-mark';
import { SiteNavigation } from '@/components/site-navigation';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { createClient } from '@/lib/supabase/server';

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const metadata = user?.user_metadata ?? {};
  const name =
    typeof metadata.full_name === 'string'
      ? metadata.full_name
      : typeof metadata.name === 'string'
        ? metadata.name
        : user?.email;
  const avatarUrl =
    typeof metadata.avatar_url === 'string'
      ? metadata.avatar_url
      : typeof metadata.picture === 'string'
        ? metadata.picture
        : undefined;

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
        <Link
          href="/"
          aria-label="Ir al inicio"
          className="flex min-h-11 shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          <BrandMark />
        </Link>
        <form
          action="/buscar"
          role="search"
          aria-label="Buscar publicaciones"
          className="hidden min-w-0 flex-1 lg:block"
        >
          <InputGroup className="mx-auto h-11 max-w-xl rounded-lg">
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              name="q"
              type="search"
              aria-label="Buscar personas, mascotas, ayudas o lugares"
              placeholder="Buscar personas, mascotas, ayudas o lugares"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton type="submit" size="icon-sm" aria-label="Buscar">
                <ArrowRight />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
        <SiteNavigation
          signedIn={Boolean(user)}
          user={user ? { name, email: user.email, avatarUrl } : undefined}
        />
      </div>
    </header>
  );
}
