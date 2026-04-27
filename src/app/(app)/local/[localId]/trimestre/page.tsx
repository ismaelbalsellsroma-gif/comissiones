import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calcularConsistencia, type CalculoMensual } from '@/lib/calculo';
import { getTrimestre, localToConfig } from '@/lib/data/local';
import { formatEur, formatMesAno, NIVEL_COLORES } from '@/lib/format';
import { cn } from '@/lib/utils';
import { NivelBadge } from '../../../_components/ui-bits';

export const dynamic = 'force-dynamic';

const HOY = { ano: 2026, mes: 4 };

type Params = Promise<{ localId: string }>;
type SearchParams = Promise<{ ano?: string; t?: string }>;

function trimestreDe(mes: number) {
  return Math.ceil(mes / 3);
}

export default async function TrimestrePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { localId } = await params;
  const sp = await searchParams;
  const ano = sp.ano ? Number(sp.ano) : HOY.ano;
  const t = sp.t ? Number(sp.t) : trimestreDe(HOY.mes);

  const data = await getTrimestre(localId, ano, t);
  if (!data) notFound();

  const { local, meses } = data;
  const calculos: CalculoMensual[] = meses
    .map((m) => m.calculo)
    .filter((c): c is CalculoMensual => c !== null);

  const consistencia =
    calculos.length === 3
      ? calcularConsistencia(calculos, localToConfig(local))
      : null;

  const trimestres = [1, 2, 3, 4];

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Trimestre · {local.nombre}</h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Q{t} {ano}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex flex-wrap gap-1">
            {trimestres.map((tr) => (
              <Link
                key={tr}
                href={`/local/${localId}/trimestre?ano=${ano}&t=${tr}`}
                className={cn(
                  'rounded-md border px-3 py-1 text-xs',
                  tr === t
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'border-[var(--color-border)] hover:bg-[var(--color-secondary)]',
                )}
              >
                Q{tr}
              </Link>
            ))}
          </div>
          <Link
            href={`/local/${localId}`}
            className="text-sm text-[var(--color-muted-foreground)] hover:underline"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {meses.map((m) => {
          if (!m.calculo) {
            return (
              <Card key={m.mes} className="border-dashed">
                <CardHeader>
                  <CardTitle className="text-base font-medium">
                    {formatMesAno(m.mes, m.ano)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-[var(--color-muted-foreground)]">
                    Sin datos.
                  </p>
                  <Link
                    href={`/local/${localId}/datos?ano=${m.ano}&mes=${m.mes}`}
                    className="mt-2 inline-flex text-xs underline underline-offset-4"
                  >
                    Añadir
                  </Link>
                </CardContent>
              </Card>
            );
          }
          const colores = NIVEL_COLORES[m.calculo.nivel];
          return (
            <div
              key={m.mes}
              className={cn('rounded-xl border p-4', colores.bg, colores.border)}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{formatMesAno(m.mes, m.ano)}</p>
                <NivelBadge nivel={m.calculo.nivel} />
              </div>
              <p className="mt-3 text-3xl font-semibold tabular-nums">
                {m.calculo.puntos.total}
                <span className="ml-1 text-sm text-[var(--color-muted-foreground)]">
                  / {m.calculo.puntos.maximo}
                </span>
              </p>
              <p className="mt-1 text-sm">
                Bonus:{' '}
                <span className="font-medium">
                  {m.calculo.activado ? formatEur(m.calculo.bonus) : 'no activado'}
                </span>
              </p>
              <p className="text-xs text-[var(--color-muted-foreground)]">
                {m.cerrado ? 'cerrado' : 'en curso'}
              </p>
            </div>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bonus de consistencia trimestral</CardTitle>
        </CardHeader>
        <CardContent>
          {!consistencia ? (
            <p className="text-sm text-[var(--color-muted-foreground)]">
              Faltan meses por registrar para calcular el trimestre.
            </p>
          ) : consistencia.elegible ? (
            <div className="space-y-2">
              <p className="text-sm">
                <span className="font-semibold">Elegible.</span>{' '}
                {consistencia.motivo}
              </p>
              <p className="text-3xl font-semibold tabular-nums">
                + {formatEur(consistencia.bonusExtra)}
              </p>
              <p className="text-xs text-[var(--color-muted-foreground)]">
                Nivel de referencia:{' '}
                {consistencia.nivelReferencia ? (
                  <NivelBadge nivel={consistencia.nivelReferencia} />
                ) : (
                  '—'
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <p className="font-medium text-rose-700 dark:text-rose-300">
                No elegible
              </p>
              <p className="text-[var(--color-muted-foreground)]">
                {consistencia.motivo}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
