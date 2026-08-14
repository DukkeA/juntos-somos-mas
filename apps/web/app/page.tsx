import Link from 'next/link';
import { EyeOff, Plus, RefreshCw, Search, SearchCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel } from '@/components/ui/field';
import { LatestPublications } from '@/components/latest-publications';
import { AnnouncementCarousel } from '@/components/announcement-carousel';

const guidance = [
  {
    icon: SearchCheck,
    title: 'Busca antes de publicar',
    description: 'Puede que otra persona ya haya compartido una actualización útil.',
  },
  {
    icon: EyeOff,
    title: 'Protege los datos sensibles',
    description: 'No publiques documentos, historias clínicas ni ubicaciones exactas.',
  },
  {
    icon: RefreshCw,
    title: 'Mantén la información al día',
    description: 'Actualiza o cierra la publicación cuando la situación cambie.',
  },
] as const;

export default function Home() {
  return (
    <>
      <section className="border-b bg-secondary/25">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <div className="max-w-4xl">
            <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-6xl">
              Encuentra información y coordina ayuda.
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
              Busca personas, mascotas, ayudas y lugares de apoyo con información reciente de la
              comunidad.
            </p>
          </div>

          <form action="/buscar" className="mt-8 max-w-3xl" role="search">
            <Field>
              <FieldLabel htmlFor="home-search">¿Qué necesitas encontrar?</FieldLabel>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  id="home-search"
                  name="q"
                  type="search"
                  className="bg-background"
                  placeholder="Nombre, mascota, municipio o tipo de ayuda"
                />
                <Button type="submit" className="sm:min-w-32">
                  <Search data-icon="inline-start" />
                  Buscar
                </Button>
              </div>
            </Field>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="text-muted-foreground">¿Tienes información útil?</span>
            <Link
              href="/publicar"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <Plus className="size-4" aria-hidden="true" />
              Crear una publicación
            </Link>
          </div>
        </div>
      </section>

      <AnnouncementCarousel />

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-7 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center sm:gap-4">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Publicaciones recientes</h2>
          <Button variant="ghost" render={<Link href="/buscar" />}>
            Explorar todas
          </Button>
        </div>
        <LatestPublications />
      </section>

      <section className="border-t bg-muted/35">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.65fr_1.35fr] lg:gap-16">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Comparte con cuidado</h2>
            <p className="mt-3 max-w-md leading-7 text-muted-foreground">
              Una publicación clara, prudente y actualizada ayuda más y protege a quienes la
              necesitan.
            </p>
          </div>
          <div className="divide-y">
            {guidance.map(({ icon: Icon, title, description }) => (
              <div key={title} className="grid gap-3 py-5 first:pt-0 sm:grid-cols-[2rem_1fr]">
                <Icon className="mt-0.5 size-5 text-primary" aria-hidden="true" />
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
