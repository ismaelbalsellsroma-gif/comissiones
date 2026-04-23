import type { Metadata } from 'next';
import { Toaster } from 'sonner';

import './globals.css';

export const metadata: Metadata = {
  title: 'Retribución variable — Grup Brillo',
  description:
    'Seguimiento de KPIs y bonus mensual de los gerentes de los locales de Grup Brillo.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--color-background)] text-[var(--color-foreground)]">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
