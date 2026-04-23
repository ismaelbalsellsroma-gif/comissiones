// Niveles y bonus asociados.
// Rangos: 0-39 sin_nivel · 40-59 bronce · 60-74 plata · 75-89 oro · 90-100 platino.

import { isNum } from './helpers';
import type { CondicionesMinimas, DatosMes, LocalConfig, Nivel } from './types';

export const UMBRAL_NIVEL: Array<{ nivel: Nivel; min: number }> = [
  { nivel: 'platino', min: 90 },
  { nivel: 'oro', min: 75 },
  { nivel: 'plata', min: 60 },
  { nivel: 'bronce', min: 40 },
];

export const ORDEN_NIVELES: Nivel[] = ['sin_nivel', 'bronce', 'plata', 'oro', 'platino'];

export function determinarNivel(puntos: number): Nivel {
  for (const { nivel, min } of UMBRAL_NIVEL) {
    if (puntos >= min) return nivel;
  }
  return 'sin_nivel';
}

export function nivelIndex(nivel: Nivel): number {
  return ORDEN_NIVELES.indexOf(nivel);
}

export function nivelMinimo(niveles: Nivel[]): Nivel {
  if (niveles.length === 0) return 'sin_nivel';
  return niveles.reduce((min, n) => (nivelIndex(n) < nivelIndex(min) ? n : min));
}

export function bonusPorNivel(nivel: Nivel, local: LocalConfig): number {
  switch (nivel) {
    case 'platino':
      return local.bonusPlatino;
    case 'oro':
      return local.bonusOro;
    case 'plata':
      return local.bonusPlata;
    case 'bronce':
      return local.bonusBronce;
    default:
      return 0;
  }
}

export function puntosAlSiguienteNivel(puntos: number): {
  siguiente: Nivel | null;
  faltan: number;
} {
  // UMBRAL_NIVEL está ordenado de mayor a menor, lo recorremos al revés.
  for (let i = UMBRAL_NIVEL.length - 1; i >= 0; i--) {
    const u = UMBRAL_NIVEL[i];
    if (puntos < u.min) {
      return { siguiente: u.nivel, faltan: u.min - puntos };
    }
  }
  return { siguiente: null, faltan: 0 };
}

export function verificarCondicionesMinimas(
  datos: DatosMes,
  local: LocalConfig,
): CondicionesMinimas {
  const fact = datos.facturacionTotal;
  const benef = datos.beneficio;
  const facturacionOk = isNum(fact) && fact >= local.facturacionMinima;
  const beneficioOk = isNum(benef) && benef >= 0;
  return {
    facturacion: {
      ok: facturacionOk,
      valor: isNum(fact) ? fact : null,
      minimo: local.facturacionMinima,
    },
    beneficio: { ok: beneficioOk, valor: isNum(benef) ? benef : null },
    todasOk: facturacionOk && beneficioOk,
  };
}
