import { describe, expect, it } from 'vitest';

import { calcularBloqueB } from '@/lib/calculo';
import { datosMaximos, productosMaximos } from './fixtures';

describe('Bloque B — facturación escalonado', () => {
  const casos: Array<[number, number, number, string]> = [
    // [facturación, presupuesto, pts esperados, etiqueta]
    [94.99, 100, 0, '94,99% → 0'],
    [95, 100, 10, '95% → 10'],
    [99.99, 100, 10, '99,99% → 10'],
    [100, 100, 15, '100% → 15'],
    [104.99, 100, 15, '104,99% → 15'],
    [105, 100, 20, '105% → 20'],
    [150, 100, 20, '150% → 20'],
  ];

  it.each(casos)(
    'facturación %s sobre presupuesto %s → %s pts',
    (fact, pres, esperados) => {
      const datos = datosMaximos();
      datos.facturacionTotal = fact;
      datos.presupuestoFacturacion = pres;
      const r = calcularBloqueB(datos, productosMaximos());
      expect(r.detalle.facturacion.puntos).toBe(esperados);
    },
  );
});

describe('Bloque B — productos (de 5)', () => {
  function productosCumplidos(n: number) {
    return productosMaximos().map((p, i) => ({
      ...p,
      vendidos: i < n ? p.objetivo + 10 : p.objetivo - 10,
    }));
  }

  it('3 de 5 → 0 pts', () => {
    const r = calcularBloqueB(datosMaximos(), productosCumplidos(3));
    expect(r.detalle.productos.puntos).toBe(0);
    expect(r.detalle.productos.nivelKpi).toBe('insuficiente');
  });

  it('4 de 5 → 5 pts (nivel bajo)', () => {
    const r = calcularBloqueB(datosMaximos(), productosCumplidos(4));
    expect(r.detalle.productos.puntos).toBe(5);
    expect(r.detalle.productos.nivelKpi).toBe('bajo');
  });

  it('5 de 5 → 10 pts máximos (nivel alto)', () => {
    const r = calcularBloqueB(datosMaximos(), productosCumplidos(5));
    expect(r.detalle.productos.puntos).toBe(10);
    expect(r.detalle.productos.nivelKpi).toBe('alto');
  });
});

describe('Bloque B — mix de ventas', () => {
  it('mix ≤ mixBajoHasta → 2 pts (bajo)', () => {
    const datos = datosMaximos();
    datos.pctBebida = 10;
    datos.pctPostres = 5; // 15 ≤ 30
    datos.mixBajoHasta = 30;
    datos.mixCorrectoHasta = 40;
    const r = calcularBloqueB(datos, productosMaximos());
    expect(r.detalle.mix.puntos).toBe(2);
    expect(r.detalle.mix.nivelKpi).toBe('bajo');
  });

  it('mix entre bajo y correcto → 3 pts', () => {
    const datos = datosMaximos();
    datos.pctBebida = 20;
    datos.pctPostres = 15; // 35 entre 30 y 40
    datos.mixBajoHasta = 30;
    datos.mixCorrectoHasta = 40;
    const r = calcularBloqueB(datos, productosMaximos());
    expect(r.detalle.mix.puntos).toBe(3);
    expect(r.detalle.mix.nivelKpi).toBe('correcto');
  });

  it('mix > correcto → 5 pts (óptimo)', () => {
    const datos = datosMaximos();
    datos.pctBebida = 30;
    datos.pctPostres = 15; // 45 > 40
    datos.mixBajoHasta = 30;
    datos.mixCorrectoHasta = 40;
    const r = calcularBloqueB(datos, productosMaximos());
    expect(r.detalle.mix.puntos).toBe(5);
    expect(r.detalle.mix.nivelKpi).toBe('optimo');
  });
});
