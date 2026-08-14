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
      <h1 className="text-3xl font-extrabold tracking-tight">Cola de moderación</h1>
      <p className="mt-3 mb-8 max-w-2xl leading-7 text-muted-foreground">
        Revisa publicaciones con tres o más reportes distintos en 24 horas. Ninguna se oculta
        automáticamente.
      </p>
      <ModerationQueue />
    </section>
  );
}
