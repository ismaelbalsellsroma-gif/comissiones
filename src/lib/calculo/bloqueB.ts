// Bloque B — Ventas (35 pts)
// - Facturación vs presupuesto (escalonado):
//     < 95% → 0 · ≥ 95% → 10 · ≥ 100% → 15 · ≥ 105% → 20
// - Productos con margen (5 productos, al menos 4 cumplen):
//     < 4 cumplidos → 0 · 4 cumplidos → 5 (bajo) · 5 cumplidos → 10 (alto)
//   El nivel "medio" (8 pts) queda reservado para cuando haya un criterio
//   basado en margen; con la regla binaria de unidades cumplidas no se
//   alcanza. Se expone en PUNTOS_B para dejarlo documentado.
// - Mix de ventas (pctBebida + pctPostres) vs umbrales del local:
//     mix ≤ mixBajoHasta       → bajo (2)
//     mix ≤ mixCorrectoHasta   → correcto (3)
//     mix > mixCorrectoHasta   → óptimo (5)

import { gte, isNum, lte } from './helpers';
import type { DatosMes, KpiDetalle, Producto, PuntosBloque } from './types';

export const MAX_BLOQUE_B = 35;

export const PUNTOS_B = {
  facturacion: { off: 0, base: 10, objetivo: 15, sobre: 20 },
  productos: { off: 0, bajo: 5, medio: 8, alto: 10 },
  mix: { bajo: 2, correcto: 3, optimo: 5 },
} as const;

function kpiFacturacion(
  facturacion: number | null,
  presupuesto: number | null,
): KpiDetalle {
  if (!isNum(facturacion) || !isNum(presupuesto) || presupuesto <= 0) {
    return { puntos: 0, maximo: PUNTOS_B.facturacion.sobre, cumplido: false };
  }
  const ratioPct = (facturacion / presupuesto) * 100;
  let puntos: number;
  let etiqueta: string;
  if (gte(ratioPct, 105)) {
    puntos = PUNTOS_B.facturacion.sobre;
    etiqueta = 'sobre-objetivo';
  } else if (gte(ratioPct, 100)) {
    puntos = PUNTOS_B.facturacion.objetivo;
    etiqueta = 'objetivo';
  } else if (gte(ratioPct, 95)) {
    puntos = PUNTOS_B.facturacion.base;
    etiqueta = 'base';
  } else {
    puntos = PUNTOS_B.facturacion.off;
    etiqueta = 'por-debajo';
  }
  return {
    puntos,
    maximo: PUNTOS_B.facturacion.sobre,
    cumplido: puntos > 0,
    valor: ratioPct,
    objetivo: 100,
    nivelKpi: etiqueta,
  };
}

function kpiProductos(productos: Producto[]): KpiDetalle {
  const validos = productos.filter((p) => isNum(p.vendidos));
  const cumplidos = validos.filter(
    (p) => isNum(p.vendidos) && p.vendidos >= p.objetivo,
  ).length;

  let puntos = 0;
  let etiqueta = 'insuficiente';
  if (cumplidos >= 5) {
    puntos = PUNTOS_B.productos.alto;
    etiqueta = 'alto';
  } else if (cumplidos === 4) {
    puntos = PUNTOS_B.productos.bajo;
    etiqueta = 'bajo';
  }

  return {
    puntos,
    maximo: PUNTOS_B.productos.alto,
    cumplido: puntos > 0,
    valor: cumplidos,
    objetivo: 4,
    nivelKpi: etiqueta,
  };
}

function kpiMix(datos: DatosMes): KpiDetalle {
  const { pctBebida, pctPostres, mixBajoHasta, mixCorrectoHasta } = datos;
  if (
    !isNum(pctBebida) ||
    !isNum(pctPostres) ||
    !isNum(mixBajoHasta) ||
    !isNum(mixCorrectoHasta)
  ) {
    return { puntos: 0, maximo: PUNTOS_B.mix.optimo, cumplido: false };
  }
  const mix = pctBebida + pctPostres;
  let puntos: number;
  let etiqueta: string;
  if (lte(mix, mixBajoHasta)) {
    puntos = PUNTOS_B.mix.bajo;
    etiqueta = 'bajo';
  } else if (lte(mix, mixCorrectoHasta)) {
    puntos = PUNTOS_B.mix.correcto;
    etiqueta = 'correcto';
  } else {
    puntos = PUNTOS_B.mix.optimo;
    etiqueta = 'optimo';
  }
  return {
    puntos,
    maximo: PUNTOS_B.mix.optimo,
    cumplido: puntos >= PUNTOS_B.mix.correcto,
    valor: mix,
    objetivo: mixCorrectoHasta,
    nivelKpi: etiqueta,
  };
}

export function calcularBloqueB(datos: DatosMes, productos: Producto[]): PuntosBloque {
  const detalle = {
    facturacion: kpiFacturacion(datos.facturacionTotal, datos.presupuestoFacturacion),
    productos: kpiProductos(productos),
    mix: kpiMix(datos),
  };
  const total =
    detalle.facturacion.puntos + detalle.productos.puntos + detalle.mix.puntos;
  return { total, maximo: MAX_BLOQUE_B, detalle };
}
