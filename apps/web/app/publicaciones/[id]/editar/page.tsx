import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { EditPublicationForm } from '@/components/edit-publication-form';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Editar publicación' };
export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/ingresar');
  const { id } = await params;
  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
        Gestión
      </p>
      <h1 className="mt-2 mb-8 text-3xl font-extrabold">Editar publicación</h1>
      <EditPublicationForm id={id} />
    </section>
  );
}
