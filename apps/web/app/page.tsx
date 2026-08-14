import Link from "next/link";
import { Building2, HandHeart, PawPrint, Search, ShieldCheck, UserRoundSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LatestPublications } from "@/components/latest-publications";

export default function Home() {
  const shortcuts = [
    [UserRoundSearch, "Buscar persona", "/buscar?kind=CASE&subjectType=PERSON"],
    [PawPrint, "Buscar mascota", "/buscar?kind=CASE&subjectType=PET"],
    [HandHeart, "Ayudas", "/buscar?kind=AID"],
    [Building2, "Lugares de apoyo", "/buscar?kind=RESOURCE"],
  ] as const;
  return (
    <>
      <section className="relative overflow-hidden border-b bg-[linear-gradient(145deg,var(--background)_20%,color-mix(in_oklch,var(--primary)_12%,var(--background))_100%)]">
        <div
          className="absolute -right-24 -top-32 size-96 rounded-full border-[52px] border-primary/8"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-accent">
              <ShieldCheck className="size-4" /> Información comunitaria
            </div>
            <h1 className="mt-6 max-w-3xl text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.045em] sm:text-6xl">
              Encontrarnos y ayudarnos, cuando cada minuto cuenta.
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
              Busca a una persona o mascota, comparte un hallazgo, coordina una ayuda y ubica
              lugares de apoyo en Colombia.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="h-11 px-5" render={<Link href="/buscar" />}>
                <Search data-icon="inline-start" />
                Buscar información
              </Button>
              <Button
                size="lg"
                className="h-11 px-5"
                variant="outline"
                render={<Link href="/publicar" />}
              >
                Crear una publicación
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              <strong className="text-foreground">Emergencia vital:</strong> llama al 123. Esta
              plataforma no reemplaza a las autoridades.
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-3" aria-label="Accesos rápidos">
            {shortcuts.map(([Icon, label, href]) => (
              <Link
                key={label}
                href={href}
                className="group flex min-h-36 flex-col justify-between rounded-2xl border bg-background/90 p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <Icon className="size-7 text-primary transition group-hover:scale-105" />
                <span className="font-bold">{label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
              Actividad reciente
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Publicaciones de la comunidad</h2>
          </div>
          <Button variant="ghost" render={<Link href="/buscar" />}>
            Ver todas
          </Button>
        </div>
        <LatestPublications />
      </section>
      <section className="border-y bg-muted/45">
        <div className="mx-auto grid max-w-7xl gap-7 px-4 py-12 sm:px-6 md:grid-cols-3">
          {[
            [
              "01",
              "Busca antes de publicar",
              "Evita duplicados y encuentra actualizaciones más rápido.",
            ],
            [
              "02",
              "Protege datos sensibles",
              "No publiques documentos, historias clínicas ni ubicaciones exactas de personas encontradas.",
            ],
            [
              "03",
              "Actualiza el estado",
              "Marca como resuelto cuando la ayuda o la búsqueda termine.",
            ],
          ].map(([n, t, d]) => (
            <div key={n} className="border-t border-primary/30 pt-5">
              <span className="font-mono text-xs text-primary">{n}</span>
              <h3 className="mt-2 font-bold">{t}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
