import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-muted/35">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <BrandMark />
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
            Plataforma comunitaria. En una emergencia vital llama al 123 y sigue las indicaciones de
            las autoridades.
          </p>
        </div>
        <div className="flex gap-5 text-sm">
          <Link href="/seguridad" className="hover:underline">
            Seguridad y privacidad
          </Link>
          <Link href="/acerca" className="hover:underline">
            Acerca de
          </Link>
        </div>
      </div>
    </footer>
  );
}
