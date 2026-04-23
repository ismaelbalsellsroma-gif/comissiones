// Bloque A — Rentabilidad (45 pts)
// - Food cost mensual ≤ objetivo → 20 pts
// - Beverage cost mensual ≤ objetivo → 20 pts
// - Gastos generales controlables ≤ objetivo → 5 pts
//
// Los costes se introducen en € y el objetivo en %. El ratio real se calcula
// como coste / facturación total. Si falta el dato, el KPI se considera no
// cumplido y contribuye 0 pts (y el campo se añade a datosIncompletos).

import { isNum, lte, pct } from './helpers';
import type { DatosMes, PuntosBloque } from './types';

export const MAX_BLOQUE_A = 45;

export const PUNTOS_A = {
  foodCost: 20,
  beverageCost: 20,
  gastosGenerales: 5,
} as const;

export function calcularBloqueA(datos: DatosMes): PuntosBloque {
  const fact = datos.facturacionTotal;

  const foodCost =
    isNum(fact) && fact > 0 && isNum(datos.costeComida)
      ? pct(datos.costeComida, fact)
      : null;
  const beverageCost =
    isNum(fact) && fact > 0 && isNum(datos.costeBebida)
      ? pct(datos.costeBebida, fact)
      : null;
  const gastos =
    isNum(fact) && fact > 0 && isNum(datos.gastosGenerales)
      ? pct(datos.gastosGenerales, fact)
      : null;

  const kpi = (valor: number | null, objetivo: number | null, puntos: number) => {
    const cumplido = isNum(valor) && isNum(objetivo) ? lte(valor, objetivo) : false;
    return {
      puntos: cumplido ? puntos : 0,
      maximo: puntos,
      cumplido,
      valor: valor ?? undefined,
      objetivo: objetivo ?? undefined,
    };
  };

  const detalle = {
    foodCost: kpi(foodCost, datos.objetivoFoodCost, PUNTOS_A.foodCost),
    beverageCost: kpi(beverageCost, datos.objetivoBeverageCost, PUNTOS_A.beverageCost),
    gastosGenerales: kpi(gastos, datos.objetivoGastosGenerales, PUNTOS_A.gastosGenerales),
  };

  const total =
    detalle.foodCost.puntos +
    detalle.beverageCost.puntos +
    detalle.gastosGenerales.puntos;

  return { total, maximo: MAX_BLOQUE_A, detalle };
}
