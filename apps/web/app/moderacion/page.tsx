import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ModerationQueue } from '@/components/moderation-queue';
import { AnnouncementsManager } from '@/components/announcements-manager';
import { createClient } from '@/lib/supabase/server';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const metadata: Metadata = { title: 'Moderación' };

export default async function ModerationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/ingresar?next=/moderacion');

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Panel de moderación</h1>
      <p className="mt-3 mb-8 max-w-2xl leading-7 text-muted-foreground">
        Gestiona la información destacada del inicio y revisa publicaciones reportadas por la
        comunidad.
      </p>
      <Tabs defaultValue="announcements">
        <TabsList
          variant="brand"
          className="mx-auto mb-8 grid h-11 w-full max-w-xl grid-cols-2 rounded-lg p-1"
        >
          <TabsTrigger value="announcements" className="h-full rounded-md px-4">
            Anuncios del inicio
          </TabsTrigger>
          <TabsTrigger value="reports" className="h-full rounded-md px-4">
            Reportes
          </TabsTrigger>
        </TabsList>
        <TabsContent value="announcements">
          <AnnouncementsManager />
        </TabsContent>
        <TabsContent value="reports">
          <div className="mb-6">
            <h2 className="text-xl font-bold">Cola de publicaciones</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Revisa publicaciones con tres o más reportes distintos en 24 horas. Ninguna se oculta
              automáticamente.
            </p>
          </div>
          <ModerationQueue />
        </TabsContent>
      </Tabs>
    </section>
  );
}
