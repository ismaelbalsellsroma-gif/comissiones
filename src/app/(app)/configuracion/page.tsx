import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { prisma } from '@/lib/db/client';
import { formatEur, formatPct } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function ConfiguracionPage() {
  const locales = await prisma.local.findMany({
    orderBy: { nombre: 'asc' },
    include: { gerentes: { orderBy: { nombre: 'asc' } } },
  });

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Configuración</h1>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Locales, umbrales de bonus y gerentes. Edición masiva pendiente; hoy es
          solo lectura — los cambios se hacen en la BD o desde el seed.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {locales.map((local) => (
          <Card key={local.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{local.nombre}</CardTitle>
                  <p className="text-xs text-[var(--color-muted-foreground)]">
                    /{local.slug}
                  </p>
                </div>
                <Link
                  href={`/local/${local.id}`}
                  className="text-xs text-[var(--color-muted-foreground)] hover:underline"
                >
                  Ver dashboard →
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wide text-[var(--color-muted-foreground)]">
                  Condiciones mínimas
                </p>
                <p>Facturación mínima: {formatEur(local.facturacionMinima)}</p>
                <p>Reseñas mínimas (Google): {local.minResenas}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[var(--color-muted-foreground)]">
                  Bonus por nivel
                </p>
                <ul className="grid grid-cols-2 gap-x-4">
                  <li>Bronce: {formatEur(local.bonusBronce)}</li>
                  <li>Plata: {formatEur(local.bonusPlata)}</li>
                  <li>Oro: {formatEur(local.bonusOro)}</li>
                  <li>Platino: {formatEur(local.bonusPlatino)}</li>
                </ul>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[var(--color-muted-foreground)]">
                  Defaults para nuevos meses
                </p>
                <ul>
                  <li>Food cost: {formatPct(local.defaultFoodCost, 1)}</li>
                  <li>Beverage cost: {formatPct(local.defaultBeverageCost, 1)}</li>
                  <li>Gastos generales: {formatPct(local.defaultGastos, 1)}</li>
                  <li>
                    Nota Google objetivo:{' '}
                    {local.defaultNotaGoogle !== null
                      ? local.defaultNotaGoogle.toFixed(2)
                      : '—'}
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[var(--color-muted-foreground)]">
                  Gerentes
                </p>
                {local.gerentes.length === 0 ? (
                  <p className="text-[var(--color-muted-foreground)]">Sin gerentes.</p>
                ) : (
                  <ul>
                    {local.gerentes.map((g) => (
                      <li key={g.id}>
                        {g.nombre}{' '}
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          · {g.rol}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sesión</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[var(--color-muted-foreground)]">
          La autenticación es por contraseña global definida en{' '}
          <code>APP_PASSWORD</code>. Para cerrar sesión usa el enlace «Salir»
          de la cabecera.
        </CardContent>
      </Card>
    </section>
  );
}
