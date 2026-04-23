// Pequeños helpers numéricos usados por los bloques.

export function isNum(v: number | null | undefined): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function isBool(v: boolean | null | undefined): v is boolean {
  return typeof v === 'boolean';
}

export function pct(parte: number, total: number): number {
  if (total === 0) return 0;
  return (parte / total) * 100;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function round0(n: number): number {
  return Math.round(n);
}

// Compara con pequeña tolerancia para evitar fallos por aritmética IEEE-754
// en comparaciones "≤". La tolerancia es absoluta en la misma unidad que los
// valores comparados (%, €, etc.).
export function lte(a: number, b: number, epsilon = 1e-9): boolean {
  return a <= b + epsilon;
}

export function gte(a: number, b: number, epsilon = 1e-9): boolean {
  return a >= b - epsilon;
}
