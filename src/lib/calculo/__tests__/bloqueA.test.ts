import { describe, expect, it } from 'vitest';

import { calcularBloqueA } from '@/lib/calculo';
import { datosMaximos } from './fixtures';

describe('Bloque A — límites', () => {
  it('food cost exactamente = objetivo da 20 pts', () => {
    const datos = datosMaximos();
    datos.costeComida = 30_000; // 30% con facturación 100.000 €
    datos.objetivoFoodCost = 30;
    const r = calcularBloqueA(datos);
    expect(r.detalle.foodCost.puntos).toBe(20);
    expect(r.detalle.foodCost.cumplido).toBe(true);
  });

  it('food cost 0,1% por encima del objetivo da 0 pts', () => {
    const datos = datosMaximos();
    datos.costeComida = 30_100; // 30,1%
    datos.objetivoFoodCost = 30;
    const r = calcularBloqueA(datos);
    expect(r.detalle.foodCost.puntos).toBe(0);
    expect(r.detalle.foodCost.cumplido).toBe(false);
  });

  it('beverage cost por debajo del objetivo da 20 pts', () => {
    const datos = datosMaximos();
    datos.costeBebida = 20_000; // 20%
    datos.objetivoBeverageCost = 26;
    const r = calcularBloqueA(datos);
    expect(r.detalle.beverageCost.puntos).toBe(20);
  });

  it('gastos generales: 0,01% por encima del objetivo da 0 pts', () => {
    const datos = datosMaximos();
    datos.gastosGenerales = 5_010; // 5,01%
    datos.objetivoGastosGenerales = 5;
    const r = calcularBloqueA(datos);
    expect(r.detalle.gastosGenerales.puntos).toBe(0);
  });

  it('máximo del bloque A es 45 pts cuando todos cumplen', () => {
    const r = calcularBloqueA(datosMaximos());
    expect(r.total).toBe(45);
    expect(r.maximo).toBe(45);
  });
});
