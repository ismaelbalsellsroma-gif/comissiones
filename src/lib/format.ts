import type { Nivel } from './calculo';

const eur = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const eurDecimal = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
});

const numero = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

export function formatEur(v: number | null | undefined, decimal = false): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  return decimal ? eurDecimal.format(v) : eur.format(v);
}

export function formatPct(v: number | null | undefined, decimals = 1): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  return `${v.toFixed(decimals)}%`;
}

export function formatNum(v: number | null | undefined): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  return numero.format(v);
}

export const NIVEL_LABEL: Record<Nivel, string> = {
  sin_nivel: 'Sin nivel',
  bronce: 'Bronce',
  plata: 'Plata',
  oro: 'Oro',
  platino: 'Platino',
};

// Colores que funcionan en light/dark sin chocar con el tema OKLCH del proyecto.
export const NIVEL_COLORES: Record<
  Nivel,
  { bg: string; border: string; text: string; chip: string }
> = {
  sin_nivel: {
    bg: 'bg-zinc-100 dark:bg-zinc-900/40',
    border: 'border-zinc-300 dark:border-zinc-700',
    text: 'text-zinc-600 dark:text-zinc-400',
    chip: 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  },
  bronce: {
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-300 dark:border-amber-800',
    text: 'text-amber-700 dark:text-amber-400',
    chip: 'bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-200',
  },
  plata: {
    bg: 'bg-slate-100 dark:bg-slate-900/40',
    border: 'border-slate-300 dark:border-slate-700',
    text: 'text-slate-700 dark:text-slate-300',
    chip: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  },
  oro: {
    bg: 'bg-yellow-50 dark:bg-yellow-950/40',
    border: 'border-yellow-300 dark:border-yellow-700',
    text: 'text-yellow-700 dark:text-yellow-400',
    chip: 'bg-yellow-200 text-yellow-900 dark:bg-yellow-900 dark:text-yellow-200',
  },
  platino: {
    bg: 'bg-cyan-50 dark:bg-cyan-950/40',
    border: 'border-cyan-300 dark:border-cyan-700',
    text: 'text-cyan-700 dark:text-cyan-400',
    chip: 'bg-cyan-200 text-cyan-900 dark:bg-cyan-900 dark:text-cyan-200',
  },
};

export const MESES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function formatMesAno(mes: number, ano: number): string {
  const idx = Math.min(Math.max(mes - 1, 0), 11);
  return `${MESES_ES[idx]} ${ano}`;
}

export function mesCorto(mes: number): string {
  const idx = Math.min(Math.max(mes - 1, 0), 11);
  return MESES_ES[idx].slice(0, 3);
}
