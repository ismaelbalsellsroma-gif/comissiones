'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '@/lib/db/client';

// Helpers para parsear inputs de FormData. Los inputs vacíos llegan como ''
// y queremos almacenarlos como null en BD para que el cálculo los marque
// como datos incompletos.
const numero = z.preprocess((v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v);
  return Number.isFinite(n) ? n : null;
}, z.number().nullable());

const entero = z.preprocess((v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = typeof v === 'string' ? Number(v) : Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}, z.number().int().nullable());

const tribool = z.preprocess((v) => {
  if (v === 'si') return true;
  if (v === 'no') return false;
  return null;
}, z.boolean().nullable());

const productoSchema = z.object({
  nombre: z.string().min(1).max(80),
  objetivo: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? 0 : Number(v)),
    z.number().int().min(0),
  ),
  vendidos: entero,
});

const formSchema = z.object({
  ano: z.preprocess((v) => Number(v), z.number().int().min(2020).max(2100)),
  mes: z.preprocess((v) => Number(v), z.number().int().min(1).max(12)),
  cerrado: z.preprocess((v) => v === 'on' || v === 'true', z.boolean()),

  facturacionTotal: numero,
  costeComida: numero,
  costeBebida: numero,
  gastosGenerales: numero,
  objetivoFoodCost: numero,
  objetivoBeverageCost: numero,
  objetivoGastosGenerales: numero,

  presupuestoFacturacion: numero,
  pctBebida: numero,
  pctPostres: numero,
  mixBajoHasta: numero,
  mixCorrectoHasta: numero,

  notaGoogle: numero,
  objetivoNotaGoogle: numero,
  resenasNuevas: entero,
  resenasRespondidasATiempo: tribool,
  escandallosActualizados: tribool,
  semanasStockATiempo: entero,

  beneficio: numero,

  productos: z.array(productoSchema).length(5),
});

export async function guardarDatosMes(localId: string, formData: FormData) {
  const local = await prisma.local.findUnique({ where: { id: localId } });
  if (!local) throw new Error('Local no encontrado');

  const productosRaw = [0, 1, 2, 3, 4].map((i) => ({
    nombre: formData.get(`productos[${i}].nombre`),
    objetivo: formData.get(`productos[${i}].objetivo`),
    vendidos: formData.get(`productos[${i}].vendidos`),
  }));

  const parsed = formSchema.parse({
    ano: formData.get('ano'),
    mes: formData.get('mes'),
    cerrado: formData.get('cerrado'),
    facturacionTotal: formData.get('facturacionTotal'),
    costeComida: formData.get('costeComida'),
    costeBebida: formData.get('costeBebida'),
    gastosGenerales: formData.get('gastosGenerales'),
    objetivoFoodCost: formData.get('objetivoFoodCost'),
    objetivoBeverageCost: formData.get('objetivoBeverageCost'),
    objetivoGastosGenerales: formData.get('objetivoGastosGenerales'),
    presupuestoFacturacion: formData.get('presupuestoFacturacion'),
    pctBebida: formData.get('pctBebida'),
    pctPostres: formData.get('pctPostres'),
    mixBajoHasta: formData.get('mixBajoHasta'),
    mixCorrectoHasta: formData.get('mixCorrectoHasta'),
    notaGoogle: formData.get('notaGoogle'),
    objetivoNotaGoogle: formData.get('objetivoNotaGoogle'),
    resenasNuevas: formData.get('resenasNuevas'),
    resenasRespondidasATiempo: formData.get('resenasRespondidasATiempo'),
    escandallosActualizados: formData.get('escandallosActualizados'),
    semanasStockATiempo: formData.get('semanasStockATiempo'),
    beneficio: formData.get('beneficio'),
    productos: productosRaw,
  });

  const { productos, ano, mes, ...mesFields } = parsed;

  const existing = await prisma.mesDatos.findUnique({
    where: { localId_ano_mes: { localId, ano, mes } },
  });

  const mesRow = await prisma.mesDatos.upsert({
    where: { localId_ano_mes: { localId, ano, mes } },
    create: { localId, ano, mes, ...mesFields },
    update: mesFields,
  });

  // Resincroniza productos: borra los previos y crea los nuevos.
  if (existing) {
    await prisma.productoMes.deleteMany({ where: { mesDatosId: mesRow.id } });
  }
  await prisma.productoMes.createMany({
    data: productos.map((p, i) => ({
      mesDatosId: mesRow.id,
      nombre: p.nombre,
      objetivo: p.objetivo,
      vendidos: p.vendidos,
      orden: i,
    })),
  });

  revalidatePath('/');
  revalidatePath(`/local/${localId}`);
  revalidatePath(`/local/${localId}/datos`);
  revalidatePath(`/local/${localId}/trimestre`);
  revalidatePath('/comparativa');

  redirect(`/local/${localId}?ano=${ano}&mes=${mes}`);
}

export async function eliminarMes(localId: string, ano: number, mes: number) {
  await prisma.mesDatos.delete({
    where: { localId_ano_mes: { localId, ano, mes } },
  });
  revalidatePath('/');
  revalidatePath(`/local/${localId}`);
  revalidatePath('/comparativa');
  redirect(`/local/${localId}`);
}
