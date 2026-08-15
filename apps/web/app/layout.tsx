import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Lora, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toast';
import { Providers } from '@/components/providers';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PwaRegister } from '@/components/pwa-register';

const fontSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

const fontSerif = Lora({
  subsets: ['latin'],
  variable: '--font-serif',
});

const fontMono = IBM_Plex_Mono({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'Juntos somos más', template: '%s | Juntos somos más' },
  description:
    'Red comunitaria para encontrar personas y mascotas, coordinar ayudas y ubicar lugares de apoyo en Colombia.',
  applicationName: 'Juntos somos más',
  icons: { icon: '/icons/icon.svg', apple: '/icons/icon.svg' },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="es-CO"
      className={cn(
        'h-full',
        'antialiased',
        fontSans.variable,
        fontMono.variable,
        'font-sans',
        fontSerif.variable,
      )}
    >
      <body className="min-h-full flex flex-col">
        {/* DESIGN_CONTRACT: Emergency public-service UI; calm olive palette; Plus Jakarta hierarchy; compact information density; restrained transitions; rounded but not playful surfaces. */}
        <Providers>
          <TooltipProvider>
            <a
              href="#contenido-principal"
              className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground shadow-md transition-transform focus:translate-y-0 focus:outline-none focus:ring-3 focus:ring-ring/40"
            >
              Saltar al contenido principal
            </a>
            <SiteHeader />
            <main id="contenido-principal" tabIndex={-1} className="flex flex-1 flex-col">
              {children}
            </main>
            <SiteFooter />
          </TooltipProvider>
          <Toaster />
          <PwaRegister />
        </Providers>
      </body>
    </html>
  );
}
