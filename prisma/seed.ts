// Seed de la base de datos.
// Datos ficticios pero realistas: 4 locales con sus gerentes y 3 meses
// de KPIs cada uno (febrero y marzo cerrados, abril en curso).

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type LocalSeed = {
  slug: string;
  nombre: string;
  facturacionMinima: number;
  minResenas: number;
  bonusBronce: number;
  bonusPlata: number;
  bonusOro: number;
  bonusPlatino: number;
  defaultFoodCost: number;
  defaultBeverageCost: number;
  defaultGastos: number;
  defaultNotaGoogle: number;
  gerentes: { nombre: string; rol: 'sala' | 'cocina' }[];
};

const LOCALES: LocalSeed[] = [
  {
    slug: 'braseria-isidro',
    nombre: 'Braseria Isidro',
    facturacionMinima: 55000,
    minResenas: 15,
    bonusBronce: 100,
    bonusPlata: 200,
    bonusOro: 350,
    bonusPlatino: 500,
    defaultFoodCost: 30,
    defaultBeverageCost: 26,
    defaultGastos: 5,
    defaultNotaGoogle: 4.5,
    gerentes: [
      { nombre: 'Marc Vidal', rol: 'sala' },
      { nombre: 'Laura Gil', rol: 'cocina' },
    ],
  },
  {
    slug: 'nyam-nyam',
    nombre: 'Nyam Nyam',
    facturacionMinima: 35000,
    minResenas: 20,
    bonusBronce: 75,
    bonusPlata: 150,
    bonusOro: 275,
    bonusPlatino: 400,
    defaultFoodCost: 32,
    defaultBeverageCost: 25,
    defaultGastos: 6,
    defaultNotaGoogle: 4.4,
    gerentes: [
      { nombre: 'Joan Puig', rol: 'sala' },
      { nombre: 'Anna Roca', rol: 'cocina' },
    ],
  },
  {
    slug: 'el-barri',
    nombre: 'El Barri',
    facturacionMinima: 40000,
    minResenas: 12,
    bonusBronce: 90,
    bonusPlata: 180,
    bonusOro: 300,
    bonusPlatino: 450,
    defaultFoodCost: 30,
    defaultBeverageCost: 25,
    defaultGastos: 5.5,
    defaultNotaGoogle: 4.5,
    gerentes: [{ nombre: 'Pau Mestres', rol: 'sala' }],
  },
  {
    slug: 'el-bodegon',
    nombre: 'El Bodegón',
    facturacionMinima: 45000,
    minResenas: 18,
    bonusBronce: 100,
    bonusPlata: 200,
    bonusOro: 350,
    bonusPlatino: 500,
    defaultFoodCost: 30,
    defaultBeverageCost: 26,
    defaultGastos: 5,
    defaultNotaGoogle: 4.5,
    gerentes: [
      { nombre: 'Sara Llopis', rol: 'sala' },
      { nombre: 'David Pons', rol: 'cocina' },
    ],
  },
];

type MesSeed = {
  ano: number;
  mes: number;
  cerrado: boolean;
  facturacionTotal: number | null;
  costeComida: number | null;
  costeBebida: number | null;
  gastosGenerales: number | null;
  objetivoFoodCost: number | null;
  objetivoBeverageCost: number | null;
  objetivoGastosGenerales: number | null;
  presupuestoFacturacion: number | null;
  pctBebida: number | null;
  pctPostres: number | null;
  mixBajoHasta: number | null;
  mixCorrectoHasta: number | null;
  notaGoogle: number | null;
  objetivoNotaGoogle: number | null;
  resenasNuevas: number | null;
  resenasRespondidasATiempo: boolean | null;
  escandallosActualizados: boolean | null;
  semanasStockATiempo: number | null;
  beneficio: number | null;
  productos: { nombre: string; objetivo: number; vendidos: number | null }[];
};

function pct(facturacion: number, porcentaje: number): number {
  return Math.round(facturacion * (porcentaje / 100));
}

// Plantillas de productos por local (se reutilizan en los 3 meses, cambiando solo vendidos).
const PRODUCTOS_BASE: Record<string, { nombre: string; objetivo: number }[]> = {
  'braseria-isidro': [
    { nombre: 'Entrecot', objetivo: 110 },
    { nombre: 'Solomillo', objetivo: 65 },
    { nombre: 'Pulpo', objetivo: 55 },
    { nombre: 'Tartar', objetivo: 45 },
    { nombre: 'Coulant', objetivo: 80 },
  ],
  'nyam-nyam': [
    { nombre: 'Burger Nyam', objetivo: 180 },
    { nombre: 'Bao cerdo', objetivo: 120 },
    { nombre: 'Ramen', objetivo: 90 },
    { nombre: 'Edamame', objetivo: 150 },
    { nombre: 'Mochi', objetivo: 100 },
  ],
  'el-barri': [
    { nombre: 'Bravas', objetivo: 200 },
    { nombre: 'Croquetas', objetivo: 180 },
    { nombre: 'Calamares', objetivo: 90 },
    { nombre: 'Vermut', objetivo: 220 },
    { nombre: 'Crema catalana', objetivo: 80 },
  ],
  'el-bodegon': [
    { nombre: 'Cordero', objetivo: 70 },
    { nombre: 'Bacalao', objetivo: 65 },
    { nombre: 'Croquetas jamón', objetivo: 140 },
    { nombre: 'Tabla ibéricos', objetivo: 90 },
    { nombre: 'Tarta queso', objetivo: 75 },
  ],
};

function mesesPorLocal(slug: string): MesSeed[] {
  const productos = PRODUCTOS_BASE[slug];

  if (slug === 'braseria-isidro') {
    // Feb: Plata (~63), Mar: Oro (~78), Abr: en curso ~Plata (datos parciales)
    return [
      {
        ano: 2026,
        mes: 2,
        cerrado: true,
        facturacionTotal: 58000,
        costeComida: pct(58000, 29),
        costeBebida: pct(58000, 27),
        gastosGenerales: pct(58000, 5),
        objetivoFoodCost: 30,
        objetivoBeverageCost: 26,
        objetivoGastosGenerales: 5,
        presupuestoFacturacion: 60000,
        pctBebida: 20,
        pctPostres: 15,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.6,
        objetivoNotaGoogle: 4.5,
        resenasNuevas: 18,
        resenasRespondidasATiempo: true,
        escandallosActualizados: true,
        semanasStockATiempo: 4,
        beneficio: 2100,
        productos: [
          { ...productos[0], vendidos: 118 },
          { ...productos[1], vendidos: 70 },
          { ...productos[2], vendidos: 58 },
          { ...productos[3], vendidos: 47 },
          { ...productos[4], vendidos: 72 },
        ],
      },
      {
        ano: 2026,
        mes: 3,
        cerrado: true,
        facturacionTotal: 64000,
        costeComida: pct(64000, 28),
        costeBebida: pct(64000, 25),
        gastosGenerales: pct(64000, 4.8),
        objetivoFoodCost: 30,
        objetivoBeverageCost: 26,
        objetivoGastosGenerales: 5,
        presupuestoFacturacion: 60000,
        pctBebida: 22,
        pctPostres: 16,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.7,
        objetivoNotaGoogle: 4.5,
        resenasNuevas: 24,
        resenasRespondidasATiempo: true,
        escandallosActualizados: true,
        semanasStockATiempo: 4,
        beneficio: 4200,
        productos: [
          { ...productos[0], vendidos: 130 },
          { ...productos[1], vendidos: 78 },
          { ...productos[2], vendidos: 60 },
          { ...productos[3], vendidos: 52 },
          { ...productos[4], vendidos: 88 },
        ],
      },
      {
        ano: 2026,
        mes: 4,
        cerrado: false,
        facturacionTotal: 60500,
        costeComida: pct(60500, 29),
        costeBebida: pct(60500, 26),
        gastosGenerales: pct(60500, 5),
        objetivoFoodCost: 30,
        objetivoBeverageCost: 26,
        objetivoGastosGenerales: 5,
        presupuestoFacturacion: 62000,
        pctBebida: 21,
        pctPostres: 15,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.6,
        objetivoNotaGoogle: 4.5,
        resenasNuevas: 17,
        resenasRespondidasATiempo: true,
        escandallosActualizados: true,
        semanasStockATiempo: 3,
        beneficio: 2600,
        productos: [
          { ...productos[0], vendidos: 122 },
          { ...productos[1], vendidos: 68 },
          { ...productos[2], vendidos: 55 },
          { ...productos[3], vendidos: 44 },
          { ...productos[4], vendidos: 81 },
        ],
      },
    ];
  }

  if (slug === 'nyam-nyam') {
    // Feb: Bronce (~48), Mar: Plata (~67), Abr: incompleto
    return [
      {
        ano: 2026,
        mes: 2,
        cerrado: true,
        facturacionTotal: 38000,
        costeComida: pct(38000, 33),
        costeBebida: pct(38000, 26),
        gastosGenerales: pct(38000, 6),
        objetivoFoodCost: 32,
        objetivoBeverageCost: 25,
        objetivoGastosGenerales: 6,
        presupuestoFacturacion: 40000,
        pctBebida: 18,
        pctPostres: 10,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.3,
        objetivoNotaGoogle: 4.4,
        resenasNuevas: 22,
        resenasRespondidasATiempo: true,
        escandallosActualizados: true,
        semanasStockATiempo: 3,
        beneficio: 800,
        productos: [
          { ...productos[0], vendidos: 165 },
          { ...productos[1], vendidos: 100 },
          { ...productos[2], vendidos: 85 },
          { ...productos[3], vendidos: 130 },
          { ...productos[4], vendidos: 88 },
        ],
      },
      {
        ano: 2026,
        mes: 3,
        cerrado: true,
        facturacionTotal: 41000,
        costeComida: pct(41000, 31),
        costeBebida: pct(41000, 24),
        gastosGenerales: pct(41000, 5.8),
        objetivoFoodCost: 32,
        objetivoBeverageCost: 25,
        objetivoGastosGenerales: 6,
        presupuestoFacturacion: 40000,
        pctBebida: 22,
        pctPostres: 14,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.5,
        objetivoNotaGoogle: 4.4,
        resenasNuevas: 26,
        resenasRespondidasATiempo: true,
        escandallosActualizados: true,
        semanasStockATiempo: 4,
        beneficio: 2400,
        productos: [
          { ...productos[0], vendidos: 188 },
          { ...productos[1], vendidos: 124 },
          { ...productos[2], vendidos: 92 },
          { ...productos[3], vendidos: 152 },
          { ...productos[4], vendidos: 105 },
        ],
      },
      {
        ano: 2026,
        mes: 4,
        cerrado: false,
        facturacionTotal: 39500,
        costeComida: pct(39500, 32),
        costeBebida: pct(39500, 25),
        gastosGenerales: null,
        objetivoFoodCost: 32,
        objetivoBeverageCost: 25,
        objetivoGastosGenerales: 6,
        presupuestoFacturacion: 41000,
        pctBebida: 20,
        pctPostres: null,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.4,
        objetivoNotaGoogle: 4.4,
        resenasNuevas: 14,
        resenasRespondidasATiempo: null,
        escandallosActualizados: true,
        semanasStockATiempo: 2,
        beneficio: null,
        productos: [
          { ...productos[0], vendidos: 170 },
          { ...productos[1], vendidos: 118 },
          { ...productos[2], vendidos: 88 },
          { ...productos[3], vendidos: null },
          { ...productos[4], vendidos: null },
        ],
      },
    ];
  }

  if (slug === 'el-barri') {
    // Feb: Plata, Mar: Oro, Abr: Platino en curso
    return [
      {
        ano: 2026,
        mes: 2,
        cerrado: true,
        facturacionTotal: 44000,
        costeComida: pct(44000, 29),
        costeBebida: pct(44000, 24),
        gastosGenerales: pct(44000, 5.5),
        objetivoFoodCost: 30,
        objetivoBeverageCost: 25,
        objetivoGastosGenerales: 5.5,
        presupuestoFacturacion: 42000,
        pctBebida: 24,
        pctPostres: 12,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.5,
        objetivoNotaGoogle: 4.5,
        resenasNuevas: 14,
        resenasRespondidasATiempo: true,
        escandallosActualizados: true,
        semanasStockATiempo: 3,
        beneficio: 2900,
        productos: [
          { ...productos[0], vendidos: 215 },
          { ...productos[1], vendidos: 178 },
          { ...productos[2], vendidos: 95 },
          { ...productos[3], vendidos: 230 },
          { ...productos[4], vendidos: 75 },
        ],
      },
      {
        ano: 2026,
        mes: 3,
        cerrado: true,
        facturacionTotal: 47000,
        costeComida: pct(47000, 28),
        costeBebida: pct(47000, 23),
        gastosGenerales: pct(47000, 5.2),
        objetivoFoodCost: 30,
        objetivoBeverageCost: 25,
        objetivoGastosGenerales: 5.5,
        presupuestoFacturacion: 43000,
        pctBebida: 25,
        pctPostres: 13,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.6,
        objetivoNotaGoogle: 4.5,
        resenasNuevas: 18,
        resenasRespondidasATiempo: true,
        escandallosActualizados: true,
        semanasStockATiempo: 4,
        beneficio: 4100,
        productos: [
          { ...productos[0], vendidos: 232 },
          { ...productos[1], vendidos: 195 },
          { ...productos[2], vendidos: 105 },
          { ...productos[3], vendidos: 248 },
          { ...productos[4], vendidos: 92 },
        ],
      },
      {
        ano: 2026,
        mes: 4,
        cerrado: false,
        facturacionTotal: 49000,
        costeComida: pct(49000, 27),
        costeBebida: pct(49000, 22),
        gastosGenerales: pct(49000, 5),
        objetivoFoodCost: 30,
        objetivoBeverageCost: 25,
        objetivoGastosGenerales: 5.5,
        presupuestoFacturacion: 44000,
        pctBebida: 26,
        pctPostres: 16,
        mixBajoHasta: 30,
        mixCorrectoHasta: 40,
        notaGoogle: 4.7,
        objetivoNotaGoogle: 4.5,
        resenasNuevas: 21,
        resenasRespondidasATiempo: true,
        escandallosActualizados: true,
        semanasStockATiempo: 4,
        beneficio: 5200,
        productos: [
          { ...productos[0], vendidos: 240 },
          { ...productos[1], vendidos: 210 },
          { ...productos[2], vendidos: 110 },
          { ...productos[3], vendidos: 260 },
          { ...productos[4], vendidos: 96 },
        ],
      },
    ];
  }

  // El Bodegón — Feb: sin nivel (beneficio<0), Mar: Bronce, Abr: Plata
  return [
    {
      ano: 2026,
      mes: 2,
      cerrado: true,
      facturacionTotal: 46000,
      costeComida: pct(46000, 33),
      costeBebida: pct(46000, 28),
      gastosGenerales: pct(46000, 6.5),
      objetivoFoodCost: 30,
      objetivoBeverageCost: 26,
      objetivoGastosGenerales: 5,
      presupuestoFacturacion: 50000,
      pctBebida: 17,
      pctPostres: 9,
      mixBajoHasta: 30,
      mixCorrectoHasta: 40,
      notaGoogle: 4.3,
      objetivoNotaGoogle: 4.5,
      resenasNuevas: 12,
      resenasRespondidasATiempo: false,
      escandallosActualizados: false,
      semanasStockATiempo: 2,
      beneficio: -350,
      productos: [
        { ...productos[0], vendidos: 55 },
        { ...productos[1], vendidos: 50 },
        { ...productos[2], vendidos: 120 },
        { ...productos[3], vendidos: 70 },
        { ...productos[4], vendidos: 55 },
      ],
    },
    {
      ano: 2026,
      mes: 3,
      cerrado: true,
      facturacionTotal: 49000,
      costeComida: pct(49000, 31),
      costeBebida: pct(49000, 27),
      gastosGenerales: pct(49000, 5.2),
      objetivoFoodCost: 30,
      objetivoBeverageCost: 26,
      objetivoGastosGenerales: 5,
      presupuestoFacturacion: 50000,
      pctBebida: 19,
      pctPostres: 11,
      mixBajoHasta: 30,
      mixCorrectoHasta: 40,
      notaGoogle: 4.5,
      objetivoNotaGoogle: 4.5,
      resenasNuevas: 19,
      resenasRespondidasATiempo: true,
      escandallosActualizados: true,
      semanasStockATiempo: 3,
      beneficio: 1100,
      productos: [
        { ...productos[0], vendidos: 68 },
        { ...productos[1], vendidos: 60 },
        { ...productos[2], vendidos: 132 },
        { ...productos[3], vendidos: 82 },
        { ...productos[4], vendidos: 70 },
      ],
    },
    {
      ano: 2026,
      mes: 4,
      cerrado: false,
      facturacionTotal: 51000,
      costeComida: pct(51000, 30),
      costeBebida: pct(51000, 25),
      gastosGenerales: pct(51000, 5),
      objetivoFoodCost: 30,
      objetivoBeverageCost: 26,
      objetivoGastosGenerales: 5,
      presupuestoFacturacion: 50000,
      pctBebida: 20,
      pctPostres: 13,
      mixBajoHasta: 30,
      mixCorrectoHasta: 40,
      notaGoogle: 4.5,
      objetivoNotaGoogle: 4.5,
      resenasNuevas: 20,
      resenasRespondidasATiempo: true,
      escandallosActualizados: true,
      semanasStockATiempo: 4,
      beneficio: 2400,
      productos: [
        { ...productos[0], vendidos: 72 },
        { ...productos[1], vendidos: 64 },
        { ...productos[2], vendidos: 138 },
        { ...productos[3], vendidos: 88 },
        { ...productos[4], vendidos: 76 },
      ],
    },
  ];
}

async function main() {
  console.log('Limpiando datos previos…');
  await prisma.productoMes.deleteMany();
  await prisma.mesDatos.deleteMany();
  await prisma.gerente.deleteMany();
  await prisma.user.deleteMany();
  await prisma.local.deleteMany();

  console.log('Insertando locales…');
  for (const seed of LOCALES) {
    const local = await prisma.local.create({
      data: {
        nombre: seed.nombre,
        slug: seed.slug,
        facturacionMinima: seed.facturacionMinima,
        minResenas: seed.minResenas,
        bonusBronce: seed.bonusBronce,
        bonusPlata: seed.bonusPlata,
        bonusOro: seed.bonusOro,
        bonusPlatino: seed.bonusPlatino,
        defaultFoodCost: seed.defaultFoodCost,
        defaultBeverageCost: seed.defaultBeverageCost,
        defaultGastos: seed.defaultGastos,
        defaultNotaGoogle: seed.defaultNotaGoogle,
      },
    });

    for (const g of seed.gerentes) {
      await prisma.gerente.create({
        data: { nombre: g.nombre, rol: g.rol, localId: local.id },
      });
    }

    const meses = mesesPorLocal(seed.slug);
    for (const m of meses) {
      const { productos, ...mesData } = m;
      const mesRow = await prisma.mesDatos.create({
        data: { ...mesData, localId: local.id },
      });
      for (let i = 0; i < productos.length; i++) {
        const p = productos[i];
        await prisma.productoMes.create({
          data: {
            mesDatosId: mesRow.id,
            nombre: p.nombre,
            objetivo: p.objetivo,
            vendidos: p.vendidos,
            orden: i,
          },
        });
      }
    }

    console.log(`  · ${seed.nombre}: ${seed.gerentes.length} gerentes, ${meses.length} meses`);
  }

  console.log('Seed completado.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
