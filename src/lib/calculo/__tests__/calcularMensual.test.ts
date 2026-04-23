import { describe, expect, it } from 'vitest';

import { calcularMensual } from '@/lib/calculo';
import { ISIDRO, datosMaximos, productosMaximos } from './fixtures';

describe('calcularMensual — integración', () => {
  it('datos máximos → 100 pts platino bonus 500 €', () => {
    const r = calcularMensual(datosMaximos(), productosMaximos(), ISIDRO);
    expect(r.puntos.bloqueA.total).toBe(45);
    expect(r.puntos.bloqueB.total).toBe(35);
    expect(r.puntos.bloqueC.total).toBe(20);
    expect(r.puntos.total).toBe(100);
    expect(r.nivel).toBe('platino');
    expect(r.activado).toBe(true);
    expect(r.bonus).toBe(500);
    expect(r.datosIncompletos).toHaveLength(0);
  });

  /**
   * Caso manual pedido en el prompt:
   *   Isidro · food cost 29% vs 30% · beverage 27% vs 26% · gastos 5% vs 5%
   *   facturación 58.000 € vs presupuesto 60.000 € · beneficio +2.000 €
   *   reseñas 18 de 15 mínimas · escandallos ok · stock 4 de 5 semanas
   *   productos 4 de 5 cumplidos · mix nivel correcto
   */
  it('caso manual Isidro — 63 pts Plata bonus 200 €', () => {
    const datos = datosMaximos();
    datos.facturacionTotal = 58_000;
    datos.costeComida = 58_000 * 0.29; // 29%
    datos.costeBebida = 58_000 * 0.27; // 27% (por encima del 26% objetivo)
    datos.gastosGenerales = 58_000 * 0.05; // 5% (igual al objetivo → cumple)
    datos.objetivoFoodCost = 30;
    datos.objetivoBeverageCost = 26;
    datos.objetivoGastosGenerales = 5;
    datos.presupuestoFacturacion = 60_000; // 58/60 = 96,67% → 10 pts
    // Mix nivel correcto: usamos 35% que es > mixBajoHasta (30) y ≤ mixCorrectoHasta (40)
    datos.pctBebida = 20;
    datos.pctPostres = 15;
    datos.mixBajoHasta = 30;
    datos.mixCorrectoHasta = 40;
    datos.notaGoogle = 4.6;
    datos.objetivoNotaGoogle = 4.5;
    datos.resenasNuevas = 18;
    datos.resenasRespondidasATiempo = true;
    datos.escandallosActualizados = true;
    datos.semanasStockATiempo = 4;
    datos.beneficio = 2_000;

    // 4 de 5 productos cumplen
    const productos = productosMaximos().map((p, i) => ({
      ...p,
      vendidos: i < 4 ? p.objetivo + 5 : p.objetivo - 5,
    }));

    const r = calcularMensual(datos, productos, ISIDRO);

    expect(r.puntos.bloqueA.total).toBe(25); // 20 + 0 + 5
    expect(r.puntos.bloqueA.detalle.foodCost.puntos).toBe(20);
    expect(r.puntos.bloqueA.detalle.beverageCost.puntos).toBe(0);
    expect(r.puntos.bloqueA.detalle.gastosGenerales.puntos).toBe(5);

    expect(r.puntos.bloqueB.total).toBe(18); // 10 + 5 + 3
    expect(r.puntos.bloqueB.detalle.facturacion.puntos).toBe(10);
    expect(r.puntos.bloqueB.detalle.productos.puntos).toBe(5);
    expect(r.puntos.bloqueB.detalle.mix.puntos).toBe(3);

    expect(r.puntos.bloqueC.total).toBe(20); // 5 + 5 + 10
    expect(r.puntos.total).toBe(63);
    expect(r.nivel).toBe('plata');
    expect(r.condicionesMinimas.facturacion.ok).toBe(true);
    expect(r.condicionesMinimas.beneficio.ok).toBe(true);
    expect(r.activado).toBe(true);
    expect(r.bonus).toBe(200);
    expect(r.datosIncompletos).toHaveLength(0);
  });
});
