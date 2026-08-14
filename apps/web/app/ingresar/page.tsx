import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { GoogleLoginButton } from '@/components/google-login-button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { safeNextPath } from '@/lib/safe-next';

export const metadata: Metadata = { title: 'Ingresar' };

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

  if (user) redirect(safeNextPath(params.next, '/mis-publicaciones'));

  return (
    <section className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:py-16">
      <Link
        href="/buscar"
        className="mb-5 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Volver a explorar
      </Link>
      <Card className="w-full">
        <CardHeader>
          <h1 className="text-2xl font-bold tracking-tight">Ingresa para colaborar</h1>
          <p className="mt-2 leading-6 text-muted-foreground">
            Consultar es público. Solo necesitas una cuenta para publicar, contactar y actualizar
            información.
          </p>
        </CardHeader>
        <CardContent>
          {params.error && (
            <p
              role="alert"
              className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              No pudimos completar el ingreso. Intenta de nuevo.
            </p>
          )}
          <GoogleLoginButton next={safeNextPath(params.next, '/mis-publicaciones')} />
          <div className="mt-5 flex gap-2 text-xs leading-5 text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>Tu correo ayuda a proteger la red y nunca se muestra públicamente.</p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
