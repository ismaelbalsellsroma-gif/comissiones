// Tipos del módulo de cálculo.
// Sin Prisma ni dependencias de BD: la capa superior se encarga de
// transformar registros de BD en estas estructuras.

export type Nivel = 'sin_nivel' | 'bronce' | 'plata' | 'oro' | 'platino';

export type KpiDetalle = {
  puntos: number;
  maximo: number;
  cumplido: boolean;
  valor?: number;
  objetivo?: number;
  // Etiqueta informativa útil en la UI (ej: "bajo", "correcto", "óptimo").
  nivelKpi?: string;
};

export type PuntosBloque = {
  total: number;
  maximo: number;
  detalle: Record<string, KpiDetalle>;
};

// Datos de entrada equivalentes a MesDatos de la BD pero como objeto plano.
export type DatosMes = {
  // Bloque A — Rentabilidad (€)
  facturacionTotal: number | null;
  costeComida: number | null;
  costeBebida: number | null;
  gastosGenerales: number | null;
  // Objetivos en % (ej: 30 para 30%)
  objetivoFoodCost: number | null;
  objetivoBeverageCost: number | null;
  objetivoGastosGenerales: number | null;

  // Bloque B — Ventas
  presupuestoFacturacion: number | null;
  pctBebida: number | null; // % sobre facturación
  pctPostres: number | null; // % sobre facturación
  mixBajoHasta: number | null; // umbral superior del tramo "bajo"
  mixCorrectoHasta: number | null; // umbral superior del tramo "correcto"

  // Bloque C — Operativa
  notaGoogle: number | null;
  objetivoNotaGoogle: number | null;
  resenasNuevas: number | null;
  resenasRespondidasATiempo: boolean | null;
  escandallosActualizados: boolean | null;
  semanasStockATiempo: number | null;

  // Condiciones mínimas
  beneficio: number | null;
};

export type Producto = {
  nombre: string;
  objetivo: number;
  vendidos: number | null;
};

// Configuración del local (subconjunto de Local suficiente para el cálculo).
export type LocalConfig = {
  nombre: string;
  facturacionMinima: number;
  minResenas: number;
  bonusBronce: number;
  bonusPlata: number;
  bonusOro: number;
  bonusPlatino: number;
};

export type CondicionesMinimas = {
  facturacion: { ok: boolean; valor: number | null; minimo: number };
  beneficio: { ok: boolean; valor: number | null };
  todasOk: boolean;
};

export type CalculoMensual = {
  puntos: {
    bloqueA: PuntosBloque;
    bloqueB: PuntosBloque;
    bloqueC: PuntosBloque;
    total: number;
    maximo: number;
  };
  nivel: Nivel;
  bonus: number; // € efectivos (0 si no activado)
  bonusPotencial: number; // € que tocaría por nivel si se cumplen los mínimos
  activado: boolean;
  condicionesMinimas: CondicionesMinimas;
  mensajesAccionables: string[];
  datosIncompletos: string[];
};

export type ConsistenciaResultado = {
  elegible: boolean;
  bonusExtra: number;
  nivelReferencia: Nivel | null;
  motivo: string;
};
