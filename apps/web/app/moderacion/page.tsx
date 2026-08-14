import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ModerationQueue } from '@/components/moderation-queue';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Moderación' };
export default async function ModerationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/ingresar?next=/moderacion');
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
        Herramientas internas
      </p>
      <h1 className="mt-2 text-3xl font-extrabold">Cola de moderación</h1>
      <p className="mt-3 mb-8 text-muted-foreground">
        Publicaciones con tres o más reportes distintos en 24 horas. Ninguna se oculta
        automáticamente.
      </p>
      <ModerationQueue />
    </section>
  );
}
