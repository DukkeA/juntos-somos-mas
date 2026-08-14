import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PublicationForm } from '@/components/publication-form';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Crear publicación' };

export default async function PublishPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/ingresar?next=/publicar');

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Publicar información</h1>
      <p className="mt-3 mb-10 max-w-2xl leading-7 text-muted-foreground">
        Comparte solo lo que sabes. La claridad y la privacidad importan más que completar cada
        campo.
      </p>
      <PublicationForm />
    </section>
  );
}
