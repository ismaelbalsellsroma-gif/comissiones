import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getLocalesConMesActual } from '@/lib/data/local';
import { formatEur, formatMesAno, NIVEL_COLORES } from '@/lib/format';
import { cn } from '@/lib/utils';
import { NivelBadge, ProgressBar } from './_components/ui-bits';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const locales = await getLocalesConMesActual();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Locales</h1>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Resumen del último mes registrado por local. Pulsa en una tarjeta para ver el detalle.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
        {locales.map(({ local, mes }) => {
          if (!mes) {
            return (
              <Card key={local.id}>
                <CardHeader>
                  <CardTitle>{local.nombre}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-[var(--color-muted-foreground)]">
                  Sin datos aún. {' '}
                  <Link
                    href={`/local/${local.id}/datos`}
                    className="font-medium underline underline-offset-4"
                  >
                    Añadir mes
                  </Link>
                </CardContent>
              </Card>
            );
          }

          const c = mes.calculo;
          const colores = NIVEL_COLORES[c.nivel];

          return (
            <Link
              key={local.id}
              href={`/local/${local.id}`}
              className={cn(
                'group block rounded-xl border bg-[var(--color-card)] p-5 shadow-sm transition hover:shadow-md',
                colores.border,
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{local.nombre}</h2>
                  <p className="text-xs text-[var(--color-muted-foreground)]">
                    {formatMesAno(mes.mes, mes.ano)} · {mes.cerrado ? 'cerrado' : 'en curso'}
                  </p>
                </div>
                <NivelBadge nivel={c.nivel} />
              </div>

              <div className="mt-4 flex items-end gap-3">
                <span className="text-4xl font-semibold tabular-nums">
                  {c.puntos.total}
                </span>
                <span className="pb-1 text-sm text-[var(--color-muted-foreground)]">
                  / {c.puntos.maximo} pts
                </span>
              </div>
              <ProgressBar value={c.puntos.total} max={c.puntos.maximo} className="mt-2" />

              <div className="mt-4 flex items-center justify-between text-sm">
                <div>
                  <p className="text-[var(--color-muted-foreground)]">Bonus</p>
                  <p className="text-base font-semibold">
                    {c.activado ? (
                      formatEur(c.bonus)
                    ) : (
                      <span className="text-rose-600 dark:text-rose-400">
                        No activado
                      </span>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[var(--color-muted-foreground)]">Bloques A · B · C</p>
                  <p className="font-medium tabular-nums">
                    {c.puntos.bloqueA.total} · {c.puntos.bloqueB.total} · {c.puntos.bloqueC.total}
                  </p>
                </div>
              </div>

              {!c.activado ? (
                <p className="mt-3 rounded-md bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                  Condiciones mínimas sin cumplir:{' '}
                  {[
                    c.condicionesMinimas.facturacion.ok ? null : 'facturación',
                    c.condicionesMinimas.beneficio.ok ? null : 'beneficio',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              ) : null}

              <p className="mt-3 text-right text-xs text-[var(--color-muted-foreground)] group-hover:text-[var(--color-foreground)]">
                Ver detalle →
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
