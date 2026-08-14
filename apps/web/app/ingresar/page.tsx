import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { GoogleLoginButton } from "@/components/google-login-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Ingresar" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(safeNextPath(params.next, "/mis-publicaciones"));
  return (
    <section className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
      <Card className="w-full">
        <CardHeader>
          <span className="mb-4 grid size-11 place-items-center rounded-xl bg-primary/12 text-primary">
            <LockKeyhole />
          </span>
          <CardTitle className="text-2xl font-bold">Ingresa para colaborar</CardTitle>
          <p className="mt-2 leading-6 text-muted-foreground">
            Puedes consultar información sin cuenta. Solo pedimos inicio de sesión para publicar,
            contactar y aportar señales comunitarias.
          </p>
        </CardHeader>
        <CardContent>
          {params.error && (
            <p
              role="alert"
              className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive"
            >
              No pudimos completar el ingreso. Intenta de nuevo.
            </p>
          )}
          <GoogleLoginButton next={safeNextPath(params.next, "/mis-publicaciones")} />
          <div className="mt-5 flex gap-2 text-xs leading-5 text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            <p>
              Usamos tu identidad para proteger a la comunidad. Tu correo no se muestra
              públicamente.
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
