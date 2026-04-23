// Tipos compartidos entre UI y módulo de cálculo.
// Los tipos Prisma viven en @prisma/client y se re-exportan aquí cuando
// convenga. Esto permite tener una frontera clara entre la BD y la lógica pura.

export type Nivel = 'sin_nivel' | 'bronce' | 'plata' | 'oro' | 'platino';

export type KpiDetalle = {
  puntos: number;
  cumplido: boolean;
  valor?: number;
  objetivo?: number;
};

export type PuntosBloque = {
  total: number;
  detalle: Record<string, KpiDetalle>;
};
