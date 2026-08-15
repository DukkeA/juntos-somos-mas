import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { MyPublications } from '@/components/my-publications';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Mis publicaciones' };

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/ingresar?next=/mis-publicaciones');

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Mis publicaciones</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sesión iniciada como {user.email}</p>
      </div>
      <MyPublications />
    </section>
  );
}
