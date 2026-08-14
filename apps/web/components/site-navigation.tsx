'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const secondaryLinks = [
  ['Seguridad y privacidad', '/seguridad'],
  ['Acerca de la plataforma', '/acerca'],
] as const;

export function SiteNavigation({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const accountHref = signedIn ? '/mis-publicaciones' : '/ingresar';

  return (
    <div className="ml-auto flex items-center gap-2">
      <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
        <Button
          variant="ghost"
          className={cn(pathname === '/buscar' && 'bg-muted text-foreground')}
          render={
            <Link href="/buscar" aria-current={pathname === '/buscar' ? 'page' : undefined} />
          }
        >
          Explorar
        </Button>
        <Button
          variant="ghost"
          className={cn(pathname === accountHref && 'bg-muted text-foreground')}
          render={
            <Link href={accountHref} aria-current={pathname === accountHref ? 'page' : undefined} />
          }
        >
          {signedIn ? 'Mis publicaciones' : 'Ingresar'}
        </Button>
      </nav>

      <Button
        className="hidden sm:inline-flex"
        render={<Link href={signedIn ? '/publicar' : '/ingresar?next=/publicar'} />}
      >
        <Plus data-icon="inline-start" />
        Publicar
      </Button>

      <div className="md:hidden">
        <Sheet>
          <SheetTrigger render={<Button variant="outline" size="icon" aria-label="Abrir menú" />}>
            <Menu />
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Navegación</SheetTitle>
              <SheetDescription>
                Encuentra información o comparte una actualización.
              </SheetDescription>
            </SheetHeader>
            <nav className="flex flex-col px-4" aria-label="Navegación móvil">
              <SheetClose
                render={
                  <Link
                    href="/buscar"
                    aria-current={pathname === '/buscar' ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30',
                      pathname === '/buscar' && 'bg-muted',
                    )}
                  />
                }
              >
                Explorar publicaciones
              </SheetClose>
              <SheetClose
                render={
                  <Link
                    href={signedIn ? '/publicar' : '/ingresar?next=/publicar'}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
                  />
                }
              >
                Publicar información
              </SheetClose>
              <SheetClose
                render={
                  <Link
                    href={accountHref}
                    aria-current={pathname === accountHref ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30',
                      pathname === accountHref && 'bg-muted',
                    )}
                  />
                }
              >
                {signedIn ? 'Mis publicaciones' : 'Ingresar'}
              </SheetClose>
              <div className="my-3 border-t" />
              {secondaryLinks.map(([label, href]) => (
                <SheetClose
                  key={href}
                  render={
                    <Link
                      href={href}
                      className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
                    />
                  }
                >
                  {label}
                </SheetClose>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
