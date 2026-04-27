import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getLocalesConMesActual } from '@/lib/data/local';
import { formatEur, formatMesAno } from '@/lib/format';
import { NivelBadge } from '../_components/ui-bits';

export const dynamic = 'force-dynamic';

export default async function ComparativaPage() {
  const filas = await getLocalesConMesActual();

  const totalBonus = filas.reduce(
    (acc, f) => acc + (f.mes?.calculo.bonus ?? 0),
    0,
  );
  const totalPotencial = filas.reduce(
    (acc, f) => acc + (f.mes?.calculo.bonusPotencial ?? 0),
    0,
  );

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Comparativa</h1>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Último mes registrado de cada local. Suma del bonus efectivo del grupo
          abajo del todo.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Mes actual por local</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-left text-xs uppercase tracking-wide text-[var(--color-muted-foreground)]">
                <th className="py-2 pr-3">Local</th>
                <th className="py-2 pr-3">Mes</th>
                <th className="py-2 pr-3 text-right">A</th>
                <th className="py-2 pr-3 text-right">B</th>
                <th className="py-2 pr-3 text-right">C</th>
                <th className="py-2 pr-3 text-right">Total</th>
                <th className="py-2 pr-3">Nivel</th>
                <th className="py-2 pr-3 text-right">Bonus</th>
                <th className="py-2 pr-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {filas.map(({ local, mes }) => (
                <tr
                  key={local.id}
                  className="border-b border-[var(--color-border)] last:border-b-0"
                >
                  <td className="py-3 pr-3 font-medium">
                    <Link
                      href={`/local/${local.id}`}
                      className="hover:underline"
                    >
                      {local.nombre}
                    </Link>
                  </td>
                  <td className="py-3 pr-3 text-[var(--color-muted-foreground)]">
                    {mes ? formatMesAno(mes.mes, mes.ano) : '—'}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {mes ? mes.calculo.puntos.bloqueA.total : '—'}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {mes ? mes.calculo.puntos.bloqueB.total : '—'}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {mes ? mes.calculo.puntos.bloqueC.total : '—'}
                  </td>
                  <td className="py-3 pr-3 text-right font-semibold tabular-nums">
                    {mes ? `${mes.calculo.puntos.total}/${mes.calculo.puntos.maximo}` : '—'}
                  </td>
                  <td className="py-3 pr-3">
                    {mes ? <NivelBadge nivel={mes.calculo.nivel} /> : '—'}
                  </td>
                  <td className="py-3 pr-3 text-right font-medium tabular-nums">
                    {mes
                      ? mes.calculo.activado
                        ? formatEur(mes.calculo.bonus)
                        : '0 €'
                      : '—'}
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    {mes ? (
                      mes.calculo.activado ? (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          activado
                        </span>
                      ) : (
                        <span className="text-rose-700 dark:text-rose-400">
                          no activado
                        </span>
                      )
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="pt-3" colSpan={7}>
                  Total grupo (efectivo / potencial)
                </td>
                <td className="pt-3 pr-3 text-right tabular-nums">
                  {formatEur(totalBonus)} / {formatEur(totalPotencial)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>
    </section>
  );
}
