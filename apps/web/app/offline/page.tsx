import Link from 'next/link';
import { WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function OfflinePage() {
  return (
    <section className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-muted">
        <WifiOff className="size-7" />
      </span>
      <h1 className="mt-6 text-3xl font-bold">No hay conexión</h1>
      <p className="mt-3 leading-7 text-muted-foreground">
        Por seguridad, la información de emergencia no se guarda sin conexión. Reconéctate para ver
        datos actualizados.
      </p>
      <Button className="mt-7" render={<Link href="/" />}>
        Intentar de nuevo
      </Button>
    </section>
  );
}
