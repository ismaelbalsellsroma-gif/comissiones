import { describe, expect, it } from 'vitest';

import { calcularMensual } from '@/lib/calculo';
import { ISIDRO, datosMaximos, productosMaximos } from './fixtures';

describe('Condiciones mínimas', () => {
  it('100 pts + facturación bajo mínimo → bonus 0 €', () => {
    const datos = datosMaximos();
    datos.facturacionTotal = 50_000; // Isidro pide 55.000
    // Recalculamos los costes para mantener los ratios iguales sobre la nueva
    // facturación y conservar los 100 pts:
    datos.costeComida = 50_000 * 0.29;
    datos.costeBebida = 50_000 * 0.25;
    datos.gastosGenerales = 50_000 * 0.045;
    datos.presupuestoFacturacion = 45_000; // ratio 111%

    const r = calcularMensual(datos, productosMaximos(), ISIDRO);

    expect(r.puntos.total).toBe(100);
    expect(r.nivel).toBe('platino');
    expect(r.activado).toBe(false);
    expect(r.condicionesMinimas.facturacion.ok).toBe(false);
    expect(r.bonus).toBe(0);
    expect(r.bonusPotencial).toBe(500);
  });

  it('100 pts + beneficio negativo → bonus 0 €', () => {
    const datos = datosMaximos();
    datos.beneficio = -1_000;
    const r = calcularMensual(datos, productosMaximos(), ISIDRO);
    expect(r.puntos.total).toBe(100);
    expect(r.activado).toBe(false);
    expect(r.condicionesMinimas.beneficio.ok).toBe(false);
    expect(r.bonus).toBe(0);
  });

  it('ambas condiciones OK + 100 pts → bonus platino normal', () => {
    const r = calcularMensual(datosMaximos(), productosMaximos(), ISIDRO);
    expect(r.puntos.total).toBe(100);
    expect(r.activado).toBe(true);
    expect(r.bonus).toBe(500);
  });

  it('beneficio exactamente 0 → activado (condición es ≥ 0)', () => {
    const datos = datosMaximos();
    datos.beneficio = 0;
    const r = calcularMensual(datos, productosMaximos(), ISIDRO);
    expect(r.condicionesMinimas.beneficio.ok).toBe(true);
    expect(r.activado).toBe(true);
  });
});
