import { describe, expect, it } from 'vitest';

import { calcularConsistencia, type CalculoMensual, type Nivel } from '@/lib/calculo';
import { ISIDRO } from './fixtures';

function mesFake(nivel: Nivel, activado = true): CalculoMensual {
  return {
    puntos: {
      bloqueA: { total: 0, maximo: 45, detalle: {} },
      bloqueB: { total: 0, maximo: 35, detalle: {} },
      bloqueC: { total: 0, maximo: 20, detalle: {} },
      total: 0,
      maximo: 100,
    },
    nivel,
    bonus: 0,
    bonusPotencial: 0,
    activado,
    condicionesMinimas: {
      facturacion: { ok: true, valor: 999, minimo: 0 },
      beneficio: { ok: true, valor: 1 },
      todasOk: true,
    },
    mensajesAccionables: [],
    datosIncompletos: [],
  };
}

describe('Consistencia trimestral', () => {
  it('Oro / Oro / Bronce → bonus 1 mes Bronce', () => {
    const r = calcularConsistencia(
      [mesFake('oro'), mesFake('oro'), mesFake('bronce')],
      ISIDRO,
    );
    expect(r.elegible).toBe(true);
    expect(r.nivelReferencia).toBe('bronce');
    expect(r.bonusExtra).toBe(ISIDRO.bonusBronce);
  });

  it('Plata × 3 → bonus 1 mes Plata', () => {
    const r = calcularConsistencia(
      [mesFake('plata'), mesFake('plata'), mesFake('plata')],
      ISIDRO,
    );
    expect(r.elegible).toBe(true);
    expect(r.nivelReferencia).toBe('plata');
    expect(r.bonusExtra).toBe(ISIDRO.bonusPlata);
  });

  it('Oro / Oro / Sin nivel → sin consistencia', () => {
    const r = calcularConsistencia(
      [mesFake('oro'), mesFake('oro'), mesFake('sin_nivel')],
      ISIDRO,
    );
    expect(r.elegible).toBe(false);
    expect(r.bonusExtra).toBe(0);
    expect(r.nivelReferencia).toBeNull();
  });

  it('Bronce × 3 pero un mes no activado → sin consistencia', () => {
    const r = calcularConsistencia(
      [mesFake('bronce'), mesFake('bronce', false), mesFake('bronce')],
      ISIDRO,
    );
    expect(r.elegible).toBe(false);
    expect(r.bonusExtra).toBe(0);
    expect(r.nivelReferencia).toBeNull();
  });

  it('Platino × 3 → bonus 1 mes Platino', () => {
    const r = calcularConsistencia(
      [mesFake('platino'), mesFake('platino'), mesFake('platino')],
      ISIDRO,
    );
    expect(r.elegible).toBe(true);
    expect(r.nivelReferencia).toBe('platino');
    expect(r.bonusExtra).toBe(ISIDRO.bonusPlatino);
  });

  it('menos de 3 meses → no elegible con motivo explicativo', () => {
    const r = calcularConsistencia([mesFake('oro')], ISIDRO);
    expect(r.elegible).toBe(false);
    expect(r.motivo.length).toBeGreaterThan(0);
  });
});
