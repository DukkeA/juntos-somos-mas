import type { Metadata } from 'next';
import { MapExplorer } from '@/components/map-explorer';

export const metadata: Metadata = {
  title: 'Mapa de ayuda y reportes',
  description:
    'Explora en el mapa reportes, ofrecimientos de ayuda y lugares de apoyo publicados por la comunidad.',
};

export default function MapPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-7">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Mapa comunitario</h1>
        <p className="text-muted-foreground mt-3 max-w-3xl leading-7">
          Ubica reportes, ayudas y lugares de apoyo. Los puntos sensibles o protegidos no aparecen
          en esta vista pública; confirma siempre los detalles antes de movilizarte.
        </p>
      </div>
      <MapExplorer />
    </section>
  );
}
