import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getEvolucionLocal, getLocalConMes } from '@/lib/data/local';
import { prisma } from '@/lib/db/client';
import {
  formatEur,
  formatMesAno,
  formatNum,
  formatPct,
  mesCorto,
  NIVEL_COLORES,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import { EvolucionChart } from '../../_components/evolucion-chart';
import { KpiRow, NivelBadge, ProgressBar, Stat } from '../../_components/ui-bits';

export const dynamic = 'force-dynamic';

type Params = Promise<{ localId: string }>;
type SearchParams = Promise<{ ano?: string; mes?: string }>;

export default async function DashboardLocalPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { localId } = await params;
  const sp = await searchParams;
  const ano = sp.ano ? Number(sp.ano) : undefined;
  const mes = sp.mes ? Number(sp.mes) : undefined;

  const data = await getLocalConMes(localId, ano, mes);
  if (!data) notFound();

  const { local, mes: mesActual } = data;
  const todosLosMeses = await prisma.mesDatos.findMany({
    where: { localId },
    orderBy: [{ ano: 'desc' }, { mes: 'desc' }],
    select: { ano: true, mes: true, cerrado: true },
  });
  const evolucion = await getEvolucionLocal(localId, 6);
  const evolucionData = evolucion.map((e) => ({
    ano: e.ano,
    mes: e.mes,
    total: e.calculo.puntos.total,
    bonus: e.calculo.bonus,
  }));

  if (!mesActual) {
    return (
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold">{local.nombre}</h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Sin datos registrados. Empieza añadiendo el mes en curso.
          </p>
        </header>
        <Link
          href={`/local/${local.id}/datos`}
          className="inline-flex rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)]"
        >
          Añadir datos del mes
        </Link>
      </section>
    );
  }

  const c = mesActual.calculo;
  const colores = NIVEL_COLORES[c.nivel];

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{local.nombre}</h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            {formatMesAno(mesActual.mes, mesActual.ano)} ·{' '}
            {mesActual.cerrado ? 'cerrado' : 'en curso'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1">
            {todosLosMeses.map((m) => {
              const activo = m.ano === mesActual.ano && m.mes === mesActual.mes;
              return (
                <Link
                  key={`${m.ano}-${m.mes}`}
                  href={`/local/${local.id}?ano=${m.ano}&mes=${m.mes}`}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs tabular-nums',
                    activo
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                      : 'border-[var(--color-border)] hover:bg-[var(--color-secondary)]',
                  )}
                >
                  {mesCorto(m.mes)} {String(m.ano).slice(-2)}
                </Link>
              );
            })}
          </div>
          <Link
            href={`/local/${local.id}/datos?ano=${mesActual.ano}&mes=${mesActual.mes}`}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-secondary)]"
          >
            Editar datos
          </Link>
          <Link
            href={`/local/${local.id}/trimestre`}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm hover:bg-[var(--color-secondary)]"
          >
            Trimestre
          </Link>
        </div>
      </header>

      {/* Resumen */}
      <div className={cn('rounded-xl border p-5', colores.bg, colores.border)}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-semibold tabular-nums">
                {c.puntos.total}
              </span>
              <span className="text-sm text-[var(--color-muted-foreground)]">
                / {c.puntos.maximo} pts
              </span>
            </div>
            <NivelBadge nivel={c.nivel} className="mt-2" />
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <Stat
              label="Bloque A"
              value={`${c.puntos.bloqueA.total}/${c.puntos.bloqueA.maximo}`}
              hint="Rentabilidad"
            />
            <Stat
              label="Bloque B"
              value={`${c.puntos.bloqueB.total}/${c.puntos.bloqueB.maximo}`}
              hint="Ventas"
            />
            <Stat
              label="Bloque C"
              value={`${c.puntos.bloqueC.total}/${c.puntos.bloqueC.maximo}`}
              hint="Operativa"
            />
            <Stat
              label="Bonus"
              value={c.activado ? formatEur(c.bonus) : '—'}
              hint={c.activado ? 'activado' : 'no activado'}
            />
          </div>
        </div>
        <ProgressBar value={c.puntos.total} max={c.puntos.maximo} className="mt-4" />
      </div>

      {!c.activado ? (
        <Card className="border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40">
          <CardHeader>
            <CardTitle className="text-rose-700 dark:text-rose-300">
              Condiciones mínimas no cumplidas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-rose-700 dark:text-rose-300">
            {!c.condicionesMinimas.facturacion.ok ? (
              <p>
                · Facturación: {formatEur(c.condicionesMinimas.facturacion.valor)}{' '}
                (mínimo {formatEur(c.condicionesMinimas.facturacion.minimo)})
              </p>
            ) : null}
            {!c.condicionesMinimas.beneficio.ok ? (
              <p>
                · Beneficio: {formatEur(c.condicionesMinimas.beneficio.valor)}{' '}
                (debe ser ≥ 0)
              </p>
            ) : null}
            <p className="mt-2 text-xs text-rose-600/80 dark:text-rose-400/80">
              Mientras no se cumplan las dos condiciones, el bonus es 0 € aunque haya
              puntos suficientes.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <BloqueACard kpi={c.puntos.bloqueA} />
        <BloqueBCard kpi={c.puntos.bloqueB} />
        <BloqueCCard kpi={c.puntos.bloqueC} />
      </div>

      <ProductosCard productos={mesActual.productos} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Mensajes accionables</CardTitle>
          </CardHeader>
          <CardContent>
            {c.mensajesAccionables.length === 0 ? (
              <p className="text-sm text-[var(--color-muted-foreground)]">
                Todo en orden este mes.
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {c.mensajesAccionables.map((m, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-0.5 text-[var(--color-muted-foreground)]">→</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Datos incompletos</CardTitle>
          </CardHeader>
          <CardContent>
            {c.datosIncompletos.length === 0 ? (
              <p className="text-sm text-emerald-700 dark:text-emerald-400">
                Todos los KPIs tienen dato.
              </p>
            ) : (
              <ul className="space-y-1 text-sm text-[var(--color-muted-foreground)]">
                {c.datosIncompletos.map((d, i) => (
                  <li key={i}>· {d}</li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Evolución (últimos {evolucionData.length} meses)</CardTitle>
        </CardHeader>
        <CardContent>
          <EvolucionChart data={evolucionData} />
        </CardContent>
      </Card>
    </section>
  );
}

function BloqueACard({
  kpi,
}: {
  kpi: import('@/lib/calculo').PuntosBloque;
}) {
  const fc = kpi.detalle.foodCost;
  const bc = kpi.detalle.beverageCost;
  const gg = kpi.detalle.gastosGenerales;
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Bloque A · Rentabilidad</CardTitle>
          <span className="text-sm tabular-nums">
            <span className="font-semibold">{kpi.total}</span>
            <span className="text-[var(--color-muted-foreground)]">/{kpi.maximo}</span>
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        <KpiRow
          label="Food cost"
          cumplido={fc.cumplido}
          puntos={fc.puntos}
          maximo={fc.maximo}
          detalle={`${formatPct(fc.valor, 1)} · objetivo ${formatPct(fc.objetivo, 0)}`}
        />
        <KpiRow
          label="Beverage cost"
          cumplido={bc.cumplido}
          puntos={bc.puntos}
          maximo={bc.maximo}
          detalle={`${formatPct(bc.valor, 1)} · objetivo ${formatPct(bc.objetivo, 0)}`}
        />
        <KpiRow
          label="Gastos generales"
          cumplido={gg.cumplido}
          puntos={gg.puntos}
          maximo={gg.maximo}
          detalle={`${formatPct(gg.valor, 1)} · objetivo ${formatPct(gg.objetivo, 0)}`}
        />
      </CardContent>
    </Card>
  );
}

function BloqueBCard({
  kpi,
}: {
  kpi: import('@/lib/calculo').PuntosBloque;
}) {
  const f = kpi.detalle.facturacion;
  const p = kpi.detalle.productos;
  const m = kpi.detalle.mix;
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Bloque B · Ventas</CardTitle>
          <span className="text-sm tabular-nums">
            <span className="font-semibold">{kpi.total}</span>
            <span className="text-[var(--color-muted-foreground)]">/{kpi.maximo}</span>
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        <KpiRow
          label="Facturación vs presupuesto"
          cumplido={f.cumplido}
          puntos={f.puntos}
          maximo={f.maximo}
          detalle={
            f.valor !== undefined
              ? `${formatPct(f.valor, 1)} del presupuesto · ${f.nivelKpi ?? ''}`
              : '—'
          }
        />
        <KpiRow
          label="Productos cumplidos"
          cumplido={p.cumplido}
          puntos={p.puntos}
          maximo={p.maximo}
          detalle={`${p.valor ?? 0} de 5 · ${p.nivelKpi ?? ''}`}
        />
        <KpiRow
          label="Mix bebida + postres"
          cumplido={m.cumplido}
          puntos={m.puntos}
          maximo={m.maximo}
          detalle={
            m.valor !== undefined
              ? `${formatPct(m.valor, 1)} · ${m.nivelKpi ?? ''}`
              : '—'
          }
        />
      </CardContent>
    </Card>
  );
}

function BloqueCCard({
  kpi,
}: {
  kpi: import('@/lib/calculo').PuntosBloque;
}) {
  const g = kpi.detalle.google;
  const e = kpi.detalle.escandallos;
  const s = kpi.detalle.stock;
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Bloque C · Operativa</CardTitle>
          <span className="text-sm tabular-nums">
            <span className="font-semibold">{kpi.total}</span>
            <span className="text-[var(--color-muted-foreground)]">/{kpi.maximo}</span>
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        <KpiRow
          label="Google: nota, reseñas y respuestas"
          cumplido={g.cumplido}
          puntos={g.puntos}
          maximo={g.maximo}
          detalle={
            g.valor !== undefined
              ? `nota ${formatNum(g.valor)} · objetivo ${formatNum(g.objetivo)}`
              : '—'
          }
        />
        <KpiRow
          label="Escandallos actualizados"
          cumplido={e.cumplido}
          puntos={e.puntos}
          maximo={e.maximo}
        />
        <KpiRow
          label="Stock semanal a tiempo"
          cumplido={s.cumplido}
          puntos={s.puntos}
          maximo={s.maximo}
          detalle={
            s.valor !== undefined
              ? `${s.valor} semanas · mínimo ${s.objetivo ?? 3}`
              : '—'
          }
        />
      </CardContent>
    </Card>
  );
}

function ProductosCard({
  productos,
}: {
  productos: { id: string; nombre: string; objetivo: number; vendidos: number | null }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Productos del mes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {productos.map((p) => {
            const cumplido = p.vendidos !== null && p.vendidos >= p.objetivo;
            const ratio =
              p.vendidos !== null ? Math.min(1, p.vendidos / p.objetivo) : 0;
            return (
              <div
                key={p.id}
                className="rounded-lg border border-[var(--color-border)] p-3"
              >
                <p className="text-sm font-medium">{p.nombre}</p>
                <p className="mt-1 text-xs tabular-nums text-[var(--color-muted-foreground)]">
                  {p.vendidos ?? '—'} / {p.objetivo}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--color-secondary)]">
                  <div
                    className={cn(
                      'h-full rounded-full',
                      cumplido ? 'bg-emerald-500' : 'bg-rose-400',
                    )}
                    style={{ width: `${ratio * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
