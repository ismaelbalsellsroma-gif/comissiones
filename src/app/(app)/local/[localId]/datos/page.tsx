import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { prisma } from '@/lib/db/client';
import { formatMesAno, MESES_ES } from '@/lib/format';
import { guardarDatosMes } from './actions';

export const dynamic = 'force-dynamic';

type Params = Promise<{ localId: string }>;
type SearchParams = Promise<{ ano?: string; mes?: string }>;

const HOY = { ano: 2026, mes: 4 };

function triboolValue(v: boolean | null): string {
  if (v === true) return 'si';
  if (v === false) return 'no';
  return '';
}

export default async function DatosPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { localId } = await params;
  const sp = await searchParams;
  const ano = sp.ano ? Number(sp.ano) : HOY.ano;
  const mes = sp.mes ? Number(sp.mes) : HOY.mes;

  const local = await prisma.local.findUnique({ where: { id: localId } });
  if (!local) notFound();

  const existing = await prisma.mesDatos.findUnique({
    where: { localId_ano_mes: { localId, ano, mes } },
    include: { productos: { orderBy: { orden: 'asc' } } },
  });

  const productos =
    existing?.productos && existing.productos.length === 5
      ? existing.productos.map((p) => ({
          nombre: p.nombre,
          objetivo: p.objetivo,
          vendidos: p.vendidos,
        }))
      : [
          { nombre: 'Producto 1', objetivo: 0, vendidos: null as number | null },
          { nombre: 'Producto 2', objetivo: 0, vendidos: null as number | null },
          { nombre: 'Producto 3', objetivo: 0, vendidos: null as number | null },
          { nombre: 'Producto 4', objetivo: 0, vendidos: null as number | null },
          { nombre: 'Producto 5', objetivo: 0, vendidos: null as number | null },
        ];

  const v = (n: number | null | undefined) =>
    n === null || n === undefined ? '' : String(n);

  // Defaults para mes nuevo: usa los valores del local
  const defObjetivoFoodCost = existing?.objetivoFoodCost ?? local.defaultFoodCost;
  const defObjetivoBeverage = existing?.objetivoBeverageCost ?? local.defaultBeverageCost;
  const defObjetivoGastos = existing?.objetivoGastosGenerales ?? local.defaultGastos;
  const defObjetivoNota = existing?.objetivoNotaGoogle ?? local.defaultNotaGoogle;

  const guardar = guardarDatosMes.bind(null, localId);

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Datos del mes — {local.nombre}</h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            {formatMesAno(mes, ano)} {existing ? '(existente)' : '(nuevo)'}
          </p>
        </div>
        <Link
          href={`/local/${localId}`}
          className="text-sm text-[var(--color-muted-foreground)] hover:underline"
        >
          ← Volver al dashboard
        </Link>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Mes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            Para cambiar de mes, navega con la URL: <code>?ano=2026&amp;mes=5</code>.
            Atajos:
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {[3, 4, 5].map((m) => (
              <Link
                key={m}
                href={`/local/${localId}/datos?ano=${ano}&mes=${m}`}
                className="rounded-md border border-[var(--color-border)] px-2.5 py-1 text-xs"
              >
                {MESES_ES[m - 1]}
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <form action={guardar} className="space-y-6">
        <input type="hidden" name="ano" value={ano} />
        <input type="hidden" name="mes" value={mes} />

        {/* Bloque A */}
        <Card>
          <CardHeader>
            <CardTitle>Bloque A · Rentabilidad</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Facturación total (€)"
              name="facturacionTotal"
              defaultValue={v(existing?.facturacionTotal)}
              type="number"
              step="0.01"
            />
            <Field
              label="Beneficio (€)"
              name="beneficio"
              defaultValue={v(existing?.beneficio)}
              type="number"
              step="0.01"
              hint="Si es negativo, no se activa el bonus."
            />
            <Field
              label="Coste comida (€)"
              name="costeComida"
              defaultValue={v(existing?.costeComida)}
              type="number"
              step="0.01"
            />
            <Field
              label="Objetivo food cost (%)"
              name="objetivoFoodCost"
              defaultValue={v(defObjetivoFoodCost)}
              type="number"
              step="0.1"
            />
            <Field
              label="Coste bebida (€)"
              name="costeBebida"
              defaultValue={v(existing?.costeBebida)}
              type="number"
              step="0.01"
            />
            <Field
              label="Objetivo beverage cost (%)"
              name="objetivoBeverageCost"
              defaultValue={v(defObjetivoBeverage)}
              type="number"
              step="0.1"
            />
            <Field
              label="Gastos generales (€)"
              name="gastosGenerales"
              defaultValue={v(existing?.gastosGenerales)}
              type="number"
              step="0.01"
            />
            <Field
              label="Objetivo gastos (%)"
              name="objetivoGastosGenerales"
              defaultValue={v(defObjetivoGastos)}
              type="number"
              step="0.1"
            />
          </CardContent>
        </Card>

        {/* Bloque B */}
        <Card>
          <CardHeader>
            <CardTitle>Bloque B · Ventas</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Presupuesto facturación (€)"
              name="presupuestoFacturacion"
              defaultValue={v(existing?.presupuestoFacturacion)}
              type="number"
              step="0.01"
            />
            <div className="hidden sm:block" />
            <Field
              label="% bebida sobre ventas"
              name="pctBebida"
              defaultValue={v(existing?.pctBebida)}
              type="number"
              step="0.1"
            />
            <Field
              label="% postres sobre ventas"
              name="pctPostres"
              defaultValue={v(existing?.pctPostres)}
              type="number"
              step="0.1"
            />
            <Field
              label="Mix bajo hasta (%)"
              name="mixBajoHasta"
              defaultValue={v(existing?.mixBajoHasta ?? 30)}
              type="number"
              step="0.1"
              hint="Suma bebida+postres ≤ este valor → 2 pts."
            />
            <Field
              label="Mix correcto hasta (%)"
              name="mixCorrectoHasta"
              defaultValue={v(existing?.mixCorrectoHasta ?? 40)}
              type="number"
              step="0.1"
              hint="Por encima de este valor → 5 pts."
            />
          </CardContent>
        </Card>

        {/* Productos */}
        <Card>
          <CardHeader>
            <CardTitle>Productos del mes (5)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {productos.map((p, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-[1fr_120px_120px]">
                  <div>
                    <Label className="text-xs">Nombre</Label>
                    <Input
                      name={`productos[${i}].nombre`}
                      defaultValue={p.nombre}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Objetivo</Label>
                    <Input
                      name={`productos[${i}].objetivo`}
                      defaultValue={p.objetivo}
                      type="number"
                      min="0"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Vendidos</Label>
                    <Input
                      name={`productos[${i}].vendidos`}
                      defaultValue={v(p.vendidos)}
                      type="number"
                      min="0"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bloque C */}
        <Card>
          <CardHeader>
            <CardTitle>Bloque C · Operativa</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Nota Google"
              name="notaGoogle"
              defaultValue={v(existing?.notaGoogle)}
              type="number"
              step="0.01"
              min="0"
              max="5"
            />
            <Field
              label="Objetivo nota Google"
              name="objetivoNotaGoogle"
              defaultValue={v(defObjetivoNota)}
              type="number"
              step="0.01"
              min="0"
              max="5"
            />
            <Field
              label="Reseñas nuevas"
              name="resenasNuevas"
              defaultValue={v(existing?.resenasNuevas)}
              type="number"
              min="0"
            />
            <TriboolField
              label="Reseñas respondidas a tiempo (<48h)"
              name="resenasRespondidasATiempo"
              defaultValue={triboolValue(existing?.resenasRespondidasATiempo ?? null)}
            />
            <TriboolField
              label="Escandallos 100% actualizados"
              name="escandallosActualizados"
              defaultValue={triboolValue(existing?.escandallosActualizados ?? null)}
            />
            <Field
              label="Semanas con stock entregado a tiempo"
              name="semanasStockATiempo"
              defaultValue={v(existing?.semanasStockATiempo)}
              type="number"
              min="0"
              max="5"
              hint="≥ 3 semanas → 10 pts."
            />
          </CardContent>
        </Card>

        {/* Estado */}
        <Card>
          <CardHeader>
            <CardTitle>Cierre</CardTitle>
          </CardHeader>
          <CardContent>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="cerrado"
                defaultChecked={existing?.cerrado ?? false}
                className="h-4 w-4 rounded border-[var(--color-border)]"
              />
              Marcar el mes como cerrado (no se modificará tras pulsar guardar).
            </label>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Link
            href={`/local/${localId}`}
            className="rounded-md border border-[var(--color-border)] px-4 py-2 text-sm hover:bg-[var(--color-secondary)]"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            className="rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] hover:opacity-90"
          >
            Guardar
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({
  label,
  hint,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <div>
      <Label htmlFor={props.name}>{label}</Label>
      <Input id={props.name} {...props} />
      {hint ? (
        <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">{hint}</p>
      ) : null}
    </div>
  );
}

function TriboolField({
  label,
  name,
  defaultValue,
  hint,
}: {
  label: string;
  name: string;
  defaultValue: string;
  hint?: string;
}) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue}
        className="flex h-9 w-full rounded-md border border-[var(--color-input)] bg-transparent px-3 py-1 text-sm shadow-xs"
      >
        <option value="">—</option>
        <option value="si">Sí</option>
        <option value="no">No</option>
      </select>
      {hint ? (
        <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">{hint}</p>
      ) : null}
    </div>
  );
}
