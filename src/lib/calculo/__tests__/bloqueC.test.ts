import { describe, expect, it } from 'vitest';

import { calcularBloqueC } from '@/lib/calculo';
import { ISIDRO, datosMaximos } from './fixtures';

describe('Bloque C — stock', () => {
  it('2 semanas a tiempo → 0 pts', () => {
    const datos = datosMaximos();
    datos.semanasStockATiempo = 2;
    const r = calcularBloqueC(datos, ISIDRO);
    expect(r.detalle.stock.puntos).toBe(0);
    expect(r.detalle.stock.cumplido).toBe(false);
  });

  it('3 semanas → 10 pts', () => {
    const datos = datosMaximos();
    datos.semanasStockATiempo = 3;
    const r = calcularBloqueC(datos, ISIDRO);
    expect(r.detalle.stock.puntos).toBe(10);
  });

  it('5 semanas → 10 pts (máximo)', () => {
    const datos = datosMaximos();
    datos.semanasStockATiempo = 5;
    const r = calcularBloqueC(datos, ISIDRO);
    expect(r.detalle.stock.puntos).toBe(10);
  });
});

describe('Bloque C — Google', () => {
  it('nota ok + reseñas ok + respondidas → 5 pts', () => {
    const r = calcularBloqueC(datosMaximos(), ISIDRO);
    expect(r.detalle.google.puntos).toBe(5);
  });

  it('nota por debajo del objetivo → 0 pts', () => {
    const datos = datosMaximos();
    datos.notaGoogle = 4.4;
    datos.objetivoNotaGoogle = 4.5;
    const r = calcularBloqueC(datos, ISIDRO);
    expect(r.detalle.google.puntos).toBe(0);
  });

  it('reseñas por debajo del mínimo del local → 0 pts', () => {
    const datos = datosMaximos();
    datos.resenasNuevas = 10; // ISIDRO pide 15
    const r = calcularBloqueC(datos, ISIDRO);
    expect(r.detalle.google.puntos).toBe(0);
  });

  it('reseñas no respondidas a tiempo → 0 pts', () => {
    const datos = datosMaximos();
    datos.resenasRespondidasATiempo = false;
    const r = calcularBloqueC(datos, ISIDRO);
    expect(r.detalle.google.puntos).toBe(0);
  });
});

describe('Bloque C — escandallos', () => {
  it('true → 5 pts', () => {
    const r = calcularBloqueC(datosMaximos(), ISIDRO);
    expect(r.detalle.escandallos.puntos).toBe(5);
  });

  it('false o null → 0 pts', () => {
    const datos = datosMaximos();
    datos.escandallosActualizados = false;
    const r = calcularBloqueC(datos, ISIDRO);
    expect(r.detalle.escandallos.puntos).toBe(0);
  });
});
