import { describe, expect, it } from 'vitest';

import { calcularMensual, type DatosMes } from '@/lib/calculo';
import { ISIDRO } from './fixtures';

function datosVacios(): DatosMes {
  return {
    facturacionTotal: null,
    costeComida: null,
    costeBebida: null,
    gastosGenerales: null,
    objetivoFoodCost: null,
    objetivoBeverageCost: null,
    objetivoGastosGenerales: null,
    presupuestoFacturacion: null,
    pctBebida: null,
    pctPostres: null,
    mixBajoHasta: null,
    mixCorrectoHasta: null,
    notaGoogle: null,
    objetivoNotaGoogle: null,
    resenasNuevas: null,
    resenasRespondidasATiempo: null,
    escandallosActualizados: null,
    semanasStockATiempo: null,
    beneficio: null,
  };
}

describe('Datos incompletos', () => {
  it('mes totalmente vacío no lanza excepción', () => {
    expect(() => calcularMensual(datosVacios(), [], ISIDRO)).not.toThrow();
  });

  it('mes totalmente vacío → 0 pts y datosIncompletos con todos los campos', () => {
    const r = calcularMensual(datosVacios(), [], ISIDRO);
    expect(r.puntos.total).toBe(0);
    expect(r.nivel).toBe('sin_nivel');
    expect(r.bonus).toBe(0);
    expect(r.activado).toBe(false);
    expect(r.datosIncompletos.length).toBeGreaterThan(10);
    // Algunos campos concretos deben estar
    expect(r.datosIncompletos).toEqual(
      expect.arrayContaining([
        'Bloque A: facturacionTotal',
        'Bloque A: costeComida',
        'Bloque C: escandallosActualizados',
        'Mínimos: beneficio',
      ]),
    );
  });

  it('con facturación y coste comida pero sin objetivo → foodCost no cumple y lista el objetivo faltante', () => {
    const datos = datosVacios();
    datos.facturacionTotal = 60_000;
    datos.costeComida = 17_000;
    // objetivoFoodCost sigue null
    const r = calcularMensual(datos, [], ISIDRO);
    expect(r.puntos.bloqueA.detalle.foodCost.cumplido).toBe(false);
    expect(r.datosIncompletos).toEqual(
      expect.arrayContaining(['Bloque A: objetivoFoodCost']),
    );
  });

  it('productos ausentes se cuentan en datosIncompletos', () => {
    const r = calcularMensual(datosVacios(), [], ISIDRO);
    expect(r.datosIncompletos).toEqual(
      expect.arrayContaining(['Bloque B: faltan 5 productos']),
    );
  });

  it('con 5 productos sin vendidos: productos cumplidos = 0', () => {
    const productos = [
      { nombre: 'A', objetivo: 10, vendidos: null },
      { nombre: 'B', objetivo: 10, vendidos: null },
      { nombre: 'C', objetivo: 10, vendidos: null },
      { nombre: 'D', objetivo: 10, vendidos: null },
      { nombre: 'E', objetivo: 10, vendidos: null },
    ];
    const r = calcularMensual(datosVacios(), productos, ISIDRO);
    expect(r.puntos.bloqueB.detalle.productos.puntos).toBe(0);
    expect(r.datosIncompletos).toEqual(
      expect.arrayContaining([
        'Bloque B: producto 1 (A) sin vendidos',
        'Bloque B: producto 5 (E) sin vendidos',
      ]),
    );
  });
});
