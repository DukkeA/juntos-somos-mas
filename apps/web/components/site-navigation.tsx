'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  FileText,
  List,
  LogOut,
  Map,
  Menu,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Separator } from '@/components/ui/separator';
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

type NavigationUser = {
  name?: string;
  email?: string;
  avatarUrl?: string;
};

function initialsFor(value: string) {
  const initials = value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return initials || 'JS';
}

export function SiteNavigation({ signedIn, user }: { signedIn: boolean; user?: NavigationUser }) {
  const pathname = usePathname();
  const currentUser = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () =>
      apiFetch<{
        role: 'MEMBER' | 'MODERATOR' | 'ADMIN';
        publicAlias: string;
      }>('/auth/me'),
    enabled: signedIn,
    staleTime: 5 * 60_000,
  });
  const canModerate = currentUser.data?.role === 'MODERATOR' || currentUser.data?.role === 'ADMIN';
  const panelActive = pathname.startsWith('/moderacion');
  const accountName = user?.name || currentUser.data?.publicAlias || user?.email || 'Tu cuenta';

  return (
    <div className="ml-auto flex items-center gap-2">
      <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className={cn(
                  (pathname === '/buscar' || pathname === '/mapa') && 'bg-muted text-foreground',
                )}
              />
            }
          >
            Explorar
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem render={<Link href="/buscar" />}>
              <List /> Publicaciones
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/mapa" />}>
              <Map /> Mapa comunitario
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {!signedIn && (
          <Button variant="ghost" render={<Link href="/ingresar" />}>
            Ingresar
          </Button>
        )}
      </nav>

      <Button
        className="hidden sm:inline-flex"
        render={<Link href={signedIn ? '/publicar' : '/ingresar?next=/publicar'} />}
      >
        <Plus data-icon="inline-start" />
        Publicar
      </Button>

      {signedIn && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                className="rounded-full"
                aria-label={`Abrir menú de ${accountName}`}
              />
            }
          >
            <Avatar>
              {user?.avatarUrl && (
                <AvatarImage
                  src={user.avatarUrl}
                  alt={`Foto de ${accountName}`}
                  referrerPolicy="no-referrer"
                />
              )}
              <AvatarFallback>{initialsFor(accountName)}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
                <span className="truncate font-semibold text-foreground">{accountName}</span>
                {user?.email && <span className="truncate font-normal">{user.email}</span>}
              </DropdownMenuLabel>
              <DropdownMenuItem render={<Link href="/mis-publicaciones" />}>
                <FileText />
                Mis publicaciones
              </DropdownMenuItem>
              {canModerate && (
                <DropdownMenuItem
                  render={
                    <Link href="/moderacion" aria-current={panelActive ? 'page' : undefined} />
                  }
                >
                  <ShieldCheck />
                  Administrar
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <form action="/auth/signout" method="post">
              <DropdownMenuItem render={<button type="submit" className="w-full" />}>
                <LogOut />
                Cerrar sesión
              </DropdownMenuItem>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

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
            <form action="/buscar" role="search" className="px-4 pb-3">
              <InputGroup className="h-11 rounded-lg">
                <InputGroupAddon>
                  <Search aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  name="q"
                  type="search"
                  aria-label="Buscar personas, mascotas, ayudas o lugares"
                  placeholder="Buscar información"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton type="submit" size="icon-sm" aria-label="Buscar">
                    <ArrowRight />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </form>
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
                    href="/mapa"
                    aria-current={pathname === '/mapa' ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30',
                      pathname === '/mapa' && 'bg-muted',
                    )}
                  />
                }
              >
                Mapa comunitario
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
              {!signedIn && (
                <SheetClose
                  render={
                    <Link
                      href="/ingresar"
                      className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
                    />
                  }
                >
                  Ingresar
                </SheetClose>
              )}
              <Separator className="my-3" />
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
