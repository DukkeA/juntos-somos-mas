import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PublicationForm } from "@/components/publication-form";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Crear publicación" };

export default async function PublishPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/ingresar?next=/publicar");
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
        Nueva publicación
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Comparte información útil
      </h1>
      <p className="mt-3 mb-10 max-w-2xl leading-7 text-muted-foreground">
        Completa solo lo que sabes. La claridad y la privacidad son más importantes que llenar todos
        los campos.
      </p>
      <PublicationForm />
    </section>
  );
}
