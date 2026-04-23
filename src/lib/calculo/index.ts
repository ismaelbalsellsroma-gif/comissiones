// API pública del módulo de cálculo.
// Todas las funciones son puras: sin Prisma, sin I/O, sin UI.
// Las entradas (DatosMes, Producto[], LocalConfig) se construyen en la
// capa de servidor a partir de registros de Prisma antes de llamar aquí.

import { calcularBloqueA } from './bloqueA';
import { calcularBloqueB } from './bloqueB';
import { calcularBloqueC } from './bloqueC';
import { bonusPorNivel, determinarNivel, verificarCondicionesMinimas } from './niveles';
import { calcularConsistencia } from './consistencia';
import { generarMensajesAccionables } from './mensajes';
import { isNum, isBool } from './helpers';
import type { CalculoMensual, DatosMes, LocalConfig, Producto } from './types';

export type {
  CalculoMensual,
  CondicionesMinimas,
  ConsistenciaResultado,
  DatosMes,
  KpiDetalle,
  LocalConfig,
  Nivel,
  Producto,
  PuntosBloque,
} from './types';

export {
  calcularBloqueA,
  calcularBloqueB,
  calcularBloqueC,
  calcularConsistencia,
  determinarNivel,
  bonusPorNivel,
  verificarCondicionesMinimas,
  generarMensajesAccionables,
};
export { MAX_BLOQUE_A, PUNTOS_A } from './bloqueA';
export { MAX_BLOQUE_B, PUNTOS_B } from './bloqueB';
export { MAX_BLOQUE_C, PUNTOS_C } from './bloqueC';
export {
  ORDEN_NIVELES,
  UMBRAL_NIVEL,
  nivelIndex,
  nivelMinimo,
  puntosAlSiguienteNivel,
} from './niveles';

const MAXIMO_TOTAL = 45 + 35 + 20;

/**
 * Calcula puntos, nivel y bonus de un mes.
 * No lanza excepciones si faltan datos: los campos ausentes se listan en
 * `datosIncompletos` y los KPIs correspondientes puntúan 0.
 */
export function calcularMensual(
  datos: DatosMes,
  productos: Producto[],
  local: LocalConfig,
): CalculoMensual {
  const bloqueA = calcularBloqueA(datos);
  const bloqueB = calcularBloqueB(datos, productos);
  const bloqueC = calcularBloqueC(datos, local);

  const total = bloqueA.total + bloqueB.total + bloqueC.total;
  const nivel = determinarNivel(total);
  const condicionesMinimas = verificarCondicionesMinimas(datos, local);
  const bonusPotencial = bonusPorNivel(nivel, local);
  const activado = condicionesMinimas.todasOk;
  const bonus = activado ? bonusPotencial : 0;

  const datosIncompletos = listarDatosIncompletos(datos, productos);

  const calculoBase: CalculoMensual = {
    puntos: {
      bloqueA,
      bloqueB,
      bloqueC,
      total,
      maximo: MAXIMO_TOTAL,
    },
    nivel,
    bonus,
    bonusPotencial,
    activado,
    condicionesMinimas,
    mensajesAccionables: [],
    datosIncompletos,
  };

  const mensajesAccionables = generarMensajesAccionables(
    datos,
    productos,
    calculoBase,
    local,
  );

  return { ...calculoBase, mensajesAccionables };
}

function listarDatosIncompletos(datos: DatosMes, productos: Producto[]): string[] {
  const faltan: string[] = [];

  // Bloque A
  if (!isNum(datos.facturacionTotal)) faltan.push('Bloque A: facturacionTotal');
  if (!isNum(datos.costeComida)) faltan.push('Bloque A: costeComida');
  if (!isNum(datos.costeBebida)) faltan.push('Bloque A: costeBebida');
  if (!isNum(datos.gastosGenerales)) faltan.push('Bloque A: gastosGenerales');
  if (!isNum(datos.objetivoFoodCost)) faltan.push('Bloque A: objetivoFoodCost');
  if (!isNum(datos.objetivoBeverageCost)) faltan.push('Bloque A: objetivoBeverageCost');
  if (!isNum(datos.objetivoGastosGenerales))
    faltan.push('Bloque A: objetivoGastosGenerales');

  // Bloque B
  if (!isNum(datos.presupuestoFacturacion))
    faltan.push('Bloque B: presupuestoFacturacion');
  if (!isNum(datos.pctBebida)) faltan.push('Bloque B: pctBebida');
  if (!isNum(datos.pctPostres)) faltan.push('Bloque B: pctPostres');
  if (!isNum(datos.mixBajoHasta)) faltan.push('Bloque B: mixBajoHasta');
  if (!isNum(datos.mixCorrectoHasta)) faltan.push('Bloque B: mixCorrectoHasta');
  if (productos.length < 5) {
    faltan.push(`Bloque B: faltan ${5 - productos.length} productos`);
  }
  productos.forEach((p, i) => {
    if (!isNum(p.vendidos)) {
      faltan.push(`Bloque B: producto ${i + 1} (${p.nombre}) sin vendidos`);
    }
  });

  // Bloque C
  if (!isNum(datos.notaGoogle)) faltan.push('Bloque C: notaGoogle');
  if (!isNum(datos.objetivoNotaGoogle)) faltan.push('Bloque C: objetivoNotaGoogle');
  if (!isNum(datos.resenasNuevas)) faltan.push('Bloque C: resenasNuevas');
  if (!isBool(datos.resenasRespondidasATiempo))
    faltan.push('Bloque C: resenasRespondidasATiempo');
  if (!isBool(datos.escandallosActualizados))
    faltan.push('Bloque C: escandallosActualizados');
  if (!isNum(datos.semanasStockATiempo)) faltan.push('Bloque C: semanasStockATiempo');

  // Condiciones mínimas
  if (!isNum(datos.beneficio)) faltan.push('Mínimos: beneficio');

  return faltan;
}
