// Bloque C — Operativa (20 pts)
// - Valoración Google (5 pts): nota ≥ objetivo Y reseñas nuevas ≥ mínimo del
//   local Y todas las reseñas respondidas en <48h.
// - Escandallos 100% actualizados → 5 pts.
// - Stock semanal entregado a tiempo: semanasStockATiempo ≥ 3 → 10 pts.
//   (la spec admite máx. 2 semanas incompletas/mes en meses de 4-5 semanas)

import { gte, isBool, isNum } from './helpers';
import type { DatosMes, KpiDetalle, LocalConfig, PuntosBloque } from './types';

export const MAX_BLOQUE_C = 20;

export const PUNTOS_C = {
  google: 5,
  escandallos: 5,
  stock: 10,
} as const;

function kpiGoogle(datos: DatosMes, local: LocalConfig): KpiDetalle {
  const nota = datos.notaGoogle;
  const objetivo = datos.objetivoNotaGoogle;
  const resenas = datos.resenasNuevas;
  const respondidas = datos.resenasRespondidasATiempo;

  if (!isNum(nota) || !isNum(objetivo) || !isNum(resenas) || !isBool(respondidas)) {
    return {
      puntos: 0,
      maximo: PUNTOS_C.google,
      cumplido: false,
      valor: isNum(nota) ? nota : undefined,
      objetivo: isNum(objetivo) ? objetivo : undefined,
    };
  }

  const cumplido =
    gte(nota, objetivo) && resenas >= local.minResenas && respondidas === true;

  return {
    puntos: cumplido ? PUNTOS_C.google : 0,
    maximo: PUNTOS_C.google,
    cumplido,
    valor: nota,
    objetivo,
  };
}

function kpiEscandallos(datos: DatosMes): KpiDetalle {
  const ok = datos.escandallosActualizados === true;
  return {
    puntos: ok ? PUNTOS_C.escandallos : 0,
    maximo: PUNTOS_C.escandallos,
    cumplido: ok,
  };
}

function kpiStock(datos: DatosMes): KpiDetalle {
  const semanas = datos.semanasStockATiempo;
  if (!isNum(semanas)) {
    return { puntos: 0, maximo: PUNTOS_C.stock, cumplido: false };
  }
  const cumplido = semanas >= 3;
  return {
    puntos: cumplido ? PUNTOS_C.stock : 0,
    maximo: PUNTOS_C.stock,
    cumplido,
    valor: semanas,
    objetivo: 3,
  };
}

export function calcularBloqueC(datos: DatosMes, local: LocalConfig): PuntosBloque {
  const detalle = {
    google: kpiGoogle(datos, local),
    escandallos: kpiEscandallos(datos),
    stock: kpiStock(datos),
  };
  const total = detalle.google.puntos + detalle.escandallos.puntos + detalle.stock.puntos;
  return { total, maximo: MAX_BLOQUE_C, detalle };
}
