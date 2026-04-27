// Capa de datos: traduce filas de Prisma a las entradas del módulo de cálculo
// y devuelve estructuras listas para la UI (server-only).

import { prisma } from '@/lib/db/client';
import {
  calcularMensual,
  type CalculoMensual,
  type DatosMes,
  type LocalConfig,
  type Producto,
} from '@/lib/calculo';

export type LocalRow = Awaited<ReturnType<typeof prisma.local.findFirst>>;

export type MesConCalculo = {
  id: string;
  ano: number;
  mes: number;
  cerrado: boolean;
  raw: NonNullable<Awaited<ReturnType<typeof prisma.mesDatos.findFirst>>>;
  productos: { id: string; nombre: string; objetivo: number; vendidos: number | null; orden: number }[];
  calculo: CalculoMensual;
};

export type LocalConMesActual = {
  local: NonNullable<LocalRow>;
  mes: MesConCalculo | null;
};

function toLocalConfig(local: NonNullable<LocalRow>): LocalConfig {
  return {
    nombre: local.nombre,
    facturacionMinima: local.facturacionMinima,
    minResenas: local.minResenas,
    bonusBronce: local.bonusBronce,
    bonusPlata: local.bonusPlata,
    bonusOro: local.bonusOro,
    bonusPlatino: local.bonusPlatino,
  };
}

type MesPrisma = NonNullable<Awaited<ReturnType<typeof prisma.mesDatos.findFirst>>>;

function toDatosMes(m: MesPrisma): DatosMes {
  return {
    facturacionTotal: m.facturacionTotal,
    costeComida: m.costeComida,
    costeBebida: m.costeBebida,
    gastosGenerales: m.gastosGenerales,
    objetivoFoodCost: m.objetivoFoodCost,
    objetivoBeverageCost: m.objetivoBeverageCost,
    objetivoGastosGenerales: m.objetivoGastosGenerales,
    presupuestoFacturacion: m.presupuestoFacturacion,
    pctBebida: m.pctBebida,
    pctPostres: m.pctPostres,
    mixBajoHasta: m.mixBajoHasta,
    mixCorrectoHasta: m.mixCorrectoHasta,
    notaGoogle: m.notaGoogle,
    objetivoNotaGoogle: m.objetivoNotaGoogle,
    resenasNuevas: m.resenasNuevas,
    resenasRespondidasATiempo: m.resenasRespondidasATiempo,
    escandallosActualizados: m.escandallosActualizados,
    semanasStockATiempo: m.semanasStockATiempo,
    beneficio: m.beneficio,
  };
}

export async function getLocales() {
  return prisma.local.findMany({ orderBy: { nombre: 'asc' } });
}

export async function getLocalesConMesActual(): Promise<LocalConMesActual[]> {
  const locales = await prisma.local.findMany({
    orderBy: { nombre: 'asc' },
    include: {
      meses: {
        orderBy: [{ ano: 'desc' }, { mes: 'desc' }],
        take: 1,
        include: { productos: { orderBy: { orden: 'asc' } } },
      },
    },
  });

  return locales.map((local) => {
    const m = local.meses[0];
    if (!m) return { local, mes: null };
    const datos = toDatosMes(m);
    const productos: Producto[] = m.productos.map((p) => ({
      nombre: p.nombre,
      objetivo: p.objetivo,
      vendidos: p.vendidos,
    }));
    const calculo = calcularMensual(datos, productos, toLocalConfig(local));
    return {
      local,
      mes: {
        id: m.id,
        ano: m.ano,
        mes: m.mes,
        cerrado: m.cerrado,
        raw: m,
        productos: m.productos,
        calculo,
      },
    };
  });
}

export async function getLocalConMes(
  localId: string,
  ano?: number,
  mes?: number,
): Promise<LocalConMesActual | null> {
  const local = await prisma.local.findUnique({
    where: { id: localId },
    include: { gerentes: true },
  });
  if (!local) return null;

  const where = ano && mes ? { localId, ano, mes } : { localId };
  const mesRow = await prisma.mesDatos.findFirst({
    where,
    orderBy: ano && mes ? undefined : [{ ano: 'desc' }, { mes: 'desc' }],
    include: { productos: { orderBy: { orden: 'asc' } } },
  });

  if (!mesRow) return { local, mes: null };

  const datos = toDatosMes(mesRow);
  const productos: Producto[] = mesRow.productos.map((p) => ({
    nombre: p.nombre,
    objetivo: p.objetivo,
    vendidos: p.vendidos,
  }));
  const calculo = calcularMensual(datos, productos, toLocalConfig(local));

  return {
    local,
    mes: {
      id: mesRow.id,
      ano: mesRow.ano,
      mes: mesRow.mes,
      cerrado: mesRow.cerrado,
      raw: mesRow,
      productos: mesRow.productos,
      calculo,
    },
  };
}

export async function getEvolucionLocal(localId: string, ultimosMeses = 6) {
  const meses = await prisma.mesDatos.findMany({
    where: { localId },
    orderBy: [{ ano: 'desc' }, { mes: 'desc' }],
    take: ultimosMeses,
    include: { productos: { orderBy: { orden: 'asc' } } },
  });
  const local = await prisma.local.findUnique({ where: { id: localId } });
  if (!local) return [];

  const config = toLocalConfig(local);
  return meses
    .map((m) => {
      const datos = toDatosMes(m);
      const productos: Producto[] = m.productos.map((p) => ({
        nombre: p.nombre,
        objetivo: p.objetivo,
        vendidos: p.vendidos,
      }));
      const calculo = calcularMensual(datos, productos, config);
      return { ano: m.ano, mes: m.mes, calculo };
    })
    .reverse();
}

export async function getTrimestre(
  localId: string,
  ano: number,
  trimestre: number,
): Promise<{
  local: NonNullable<LocalRow>;
  meses: { ano: number; mes: number; cerrado: boolean; calculo: CalculoMensual | null }[];
} | null> {
  const local = await prisma.local.findUnique({ where: { id: localId } });
  if (!local) return null;

  const mesInicio = (trimestre - 1) * 3 + 1;
  const mesesPedidos = [mesInicio, mesInicio + 1, mesInicio + 2];
  const config = toLocalConfig(local);

  const filas = await prisma.mesDatos.findMany({
    where: { localId, ano, mes: { in: mesesPedidos } },
    include: { productos: { orderBy: { orden: 'asc' } } },
  });
  const porMes = new Map(filas.map((f) => [f.mes, f]));

  const meses = mesesPedidos.map((mes) => {
    const f = porMes.get(mes);
    if (!f) return { ano, mes, cerrado: false, calculo: null };
    const datos = toDatosMes(f);
    const productos: Producto[] = f.productos.map((p) => ({
      nombre: p.nombre,
      objetivo: p.objetivo,
      vendidos: p.vendidos,
    }));
    return {
      ano,
      mes,
      cerrado: f.cerrado,
      calculo: calcularMensual(datos, productos, config),
    };
  });

  return { local, meses };
}

export function localToConfig(local: NonNullable<LocalRow>): LocalConfig {
  return toLocalConfig(local);
}
