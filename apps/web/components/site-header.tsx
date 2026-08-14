import Link from 'next/link';
import { Menu, Plus, Search } from 'lucide-react';
import { BrandMark } from '@/components/brand-mark';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { createClient } from '@/lib/supabase/server';

const nav = [
  ['Buscar', '/buscar'],
  ['Personas y mascotas', '/buscar?kind=CASE'],
  ['Ayudas', '/buscar?kind=AID'],
  ['Lugares', '/buscar?kind=RESOURCE'],
] as const;

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/88">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Ir al inicio">
          <BrandMark />
        </Link>
        <nav
          className="ml-auto hidden items-center gap-1 lg:flex"
          aria-label="Navegación principal"
        >
          {nav.map(([label, href]) => (
            <Button key={href} variant="ghost" render={<Link href={href} />}>
              {label}
            </Button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <Button
            variant="outline"
            size="icon"
            className="sm:hidden"
            render={<Link href="/buscar" />}
            aria-label="Buscar"
          >
            <Search />
          </Button>
          <Button
            size="lg"
            render={<Link href={user ? '/publicar' : '/ingresar?next=/publicar'} />}
          >
            <Plus data-icon="inline-start" />{' '}
            <span className="hidden sm:inline">Publicar ayuda</span>
            <span className="sm:hidden">Publicar</span>
          </Button>
          <Button
            variant="ghost"
            className="hidden sm:inline-flex"
            render={<Link href={user ? '/mis-publicaciones' : '/ingresar'} />}
          >
            {user ? 'Mi cuenta' : 'Ingresar'}
          </Button>
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Abrir menú"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Menú</SheetTitle>
                <SheetDescription>Consulta y comparte información de emergencia.</SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Navegación móvil">
                {nav.map(([label, href]) => (
                  <Button
                    key={href}
                    variant="ghost"
                    className="justify-start"
                    render={<Link href={href} />}
                  >
                    {label}
                  </Button>
                ))}
                <Button
                  variant="ghost"
                  className="justify-start"
                  render={<Link href={user ? '/mis-publicaciones' : '/ingresar'} />}
                >
                  {user ? 'Mis publicaciones' : 'Ingresar'}
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
