// Fixtures compartidos por los tests del módulo de cálculo.
import type { DatosMes, LocalConfig, Producto } from '@/lib/calculo';

export const ISIDRO: LocalConfig = {
  nombre: 'Braseria Isidro',
  facturacionMinima: 55_000,
  minResenas: 15,
  bonusBronce: 100,
  bonusPlata: 200,
  bonusOro: 350,
  bonusPlatino: 500,
};

export const NYAM: LocalConfig = {
  nombre: 'Nyam Nyam',
  facturacionMinima: 35_000,
  minResenas: 20,
  bonusBronce: 75,
  bonusPlata: 150,
  bonusOro: 275,
  bonusPlatino: 400,
};

// Datos "base" con todos los KPIs cumpliendo al máximo (total 100 pts).
// Los tests individuales sobreescriben los campos que quieran forzar.
export function datosMaximos(): DatosMes {
  return {
    // Bloque A — ratios < objetivo
    facturacionTotal: 100_000,
    costeComida: 29_000, // 29% vs 30%
    costeBebida: 25_000, // 25% vs 26%
    gastosGenerales: 4_500, // 4.5% vs 5%
    objetivoFoodCost: 30,
    objetivoBeverageCost: 26,
    objetivoGastosGenerales: 5,
    // Bloque B — facturación ≥ 105% → 20 pts; mix óptimo → 5 pts
    presupuestoFacturacion: 90_000, // 111% → 20 pts
    pctBebida: 30,
    pctPostres: 15, // mix = 45 > mixCorrectoHasta (40) → óptimo
    mixBajoHasta: 30,
    mixCorrectoHasta: 40,
    // Bloque C — todo OK
    notaGoogle: 4.6,
    objetivoNotaGoogle: 4.5,
    resenasNuevas: 20,
    resenasRespondidasATiempo: true,
    escandallosActualizados: true,
    semanasStockATiempo: 4,
    // Condiciones mínimas
    beneficio: 10_000,
  };
}

export function productosMaximos(): Producto[] {
  return [
    { nombre: 'Entrecot', objetivo: 100, vendidos: 120 },
    { nombre: 'Solomillo', objetivo: 60, vendidos: 80 },
    { nombre: 'Pulpo', objetivo: 50, vendidos: 65 },
    { nombre: 'Tartar', objetivo: 40, vendidos: 55 },
    { nombre: 'Coulant', objetivo: 80, vendidos: 100 },
  ];
}
