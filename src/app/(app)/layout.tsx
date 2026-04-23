import Link from 'next/link';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-[var(--color-border)] px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="text-sm font-semibold">
            Grup Brillo · Retribución
          </Link>
          <nav className="flex gap-4 text-sm text-[var(--color-muted-foreground)]">
            <Link href="/comparativa" className="hover:text-[var(--color-foreground)]">
              Comparativa
            </Link>
            <Link href="/configuracion" className="hover:text-[var(--color-foreground)]">
              Configuración
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 px-4 py-6">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
