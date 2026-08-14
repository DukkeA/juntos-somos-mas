import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MyPublications } from "@/components/my-publications";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Mis publicaciones" };
export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/ingresar?next=/mis-publicaciones");
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            Tu actividad
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">Mis publicaciones</h1>
          <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
        </div>
        <form action="/auth/signout" method="post">
          <Button variant="outline" type="submit">
            Cerrar sesión
          </Button>
        </form>
      </div>
      <MyPublications />
    </section>
  );
}
