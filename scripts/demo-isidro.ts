// Demo end-to-end del caso manual de Braseria Isidro.
// Se ejecuta con: npx tsx scripts/demo-isidro.ts

import {
  calcularMensual,
  type DatosMes,
  type LocalConfig,
  type Producto,
} from '../src/lib/calculo';

const ISIDRO: LocalConfig = {
  nombre: 'Braseria Isidro',
  facturacionMinima: 55_000,
  minResenas: 15,
  bonusBronce: 100,
  bonusPlata: 200,
  bonusOro: 350,
  bonusPlatino: 500,
};

const datos: DatosMes = {
  // Bloque A
  facturacionTotal: 58_000,
  costeComida: 58_000 * 0.29, // 29% vs objetivo 30% → cumple
  costeBebida: 58_000 * 0.27, // 27% vs objetivo 26% → no cumple
  gastosGenerales: 58_000 * 0.05, // 5% vs objetivo 5% → cumple
  objetivoFoodCost: 30,
  objetivoBeverageCost: 26,
  objetivoGastosGenerales: 5,
  // Bloque B
  presupuestoFacturacion: 60_000, // 96,67% → 10 pts
  pctBebida: 20,
  pctPostres: 15, // mix 35 → nivel correcto → 3 pts
  mixBajoHasta: 30,
  mixCorrectoHasta: 40,
  // Bloque C
  notaGoogle: 4.6,
  objetivoNotaGoogle: 4.5,
  resenasNuevas: 18,
  resenasRespondidasATiempo: true,
  escandallosActualizados: true,
  semanasStockATiempo: 4,
  // Condiciones mínimas
  beneficio: 2_000,
};

// 4 de 5 productos cumplen.
const productos: Producto[] = [
  { nombre: 'Entrecot', objetivo: 100, vendidos: 110 },
  { nombre: 'Solomillo', objetivo: 60, vendidos: 65 },
  { nombre: 'Pulpo', objetivo: 50, vendidos: 55 },
  { nombre: 'Tartar', objetivo: 40, vendidos: 45 },
  { nombre: 'Coulant', objetivo: 80, vendidos: 70 }, // no cumple
];

const r = calcularMensual(datos, productos, ISIDRO);

console.log('Local:', ISIDRO.nombre);
console.log('—'.repeat(60));
console.log(
  'Bloque A (rentabilidad):',
  r.puntos.bloqueA.total,
  '/',
  r.puntos.bloqueA.maximo,
);
Object.entries(r.puntos.bloqueA.detalle).forEach(([k, v]) => {
  console.log(
    `  ${k}: ${v.puntos}/${v.maximo} ${v.cumplido ? '✓' : '✗'}` +
      (v.valor !== undefined
        ? `  (valor ${v.valor.toFixed(2)} / objetivo ${v.objetivo?.toFixed(2)})`
        : ''),
  );
});
console.log('Bloque B (ventas):', r.puntos.bloqueB.total, '/', r.puntos.bloqueB.maximo);
Object.entries(r.puntos.bloqueB.detalle).forEach(([k, v]) => {
  console.log(
    `  ${k}: ${v.puntos}/${v.maximo} ${v.cumplido ? '✓' : '✗'}` +
      (v.nivelKpi ? ` [${v.nivelKpi}]` : '') +
      (v.valor !== undefined ? `  (valor ${v.valor.toFixed(2)})` : ''),
  );
});
console.log(
  'Bloque C (operativa):',
  r.puntos.bloqueC.total,
  '/',
  r.puntos.bloqueC.maximo,
);
Object.entries(r.puntos.bloqueC.detalle).forEach(([k, v]) => {
  console.log(
    `  ${k}: ${v.puntos}/${v.maximo} ${v.cumplido ? '✓' : '✗'}` +
      (v.valor !== undefined ? `  (valor ${v.valor})` : ''),
  );
});
console.log('—'.repeat(60));
console.log('Puntos total:', r.puntos.total, '/', r.puntos.maximo);
console.log('Nivel:', r.nivel);
console.log('Condiciones mínimas:');
console.log(
  '  Facturación:',
  r.condicionesMinimas.facturacion.ok ? '✓' : '✗',
  `(${r.condicionesMinimas.facturacion.valor} € vs mínimo ${r.condicionesMinimas.facturacion.minimo} €)`,
);
console.log(
  '  Beneficio:  ',
  r.condicionesMinimas.beneficio.ok ? '✓' : '✗',
  `(${r.condicionesMinimas.beneficio.valor} €)`,
);
console.log('Activado:', r.activado);
console.log('Bonus:', r.bonus, '€', '(potencial', r.bonusPotencial, '€)');
console.log('—'.repeat(60));
console.log('Mensajes accionables:');
r.mensajesAccionables.forEach((m, i) => console.log(`  ${i + 1}. ${m}`));
console.log('Datos incompletos:', r.datosIncompletos.length);
