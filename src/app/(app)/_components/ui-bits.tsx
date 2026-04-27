import type { Nivel } from '@/lib/calculo';
import { NIVEL_COLORES, NIVEL_LABEL } from '@/lib/format';
import { cn } from '@/lib/utils';

export function NivelBadge({
  nivel,
  className,
}: {
  nivel: Nivel;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        NIVEL_COLORES[nivel].chip,
        className,
      )}
    >
      {NIVEL_LABEL[nivel]}
    </span>
  );
}

export function ProgressBar({
  value,
  max,
  className,
}: {
  value: number;
  max: number;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className={cn(
        'h-2 overflow-hidden rounded-full bg-[var(--color-secondary)]',
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-[var(--color-primary)] transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function KpiRow({
  label,
  cumplido,
  puntos,
  maximo,
  detalle,
}: {
  label: string;
  cumplido: boolean;
  puntos: number;
  maximo: number;
  detalle?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] py-2 last:border-b-0">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold',
              cumplido
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                : 'bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300',
            )}
          >
            {cumplido ? '✓' : '✗'}
          </span>
          <span className="text-sm font-medium">{label}</span>
        </div>
        {detalle ? (
          <p className="mt-0.5 ml-6 text-xs text-[var(--color-muted-foreground)]">
            {detalle}
          </p>
        ) : null}
      </div>
      <div className="shrink-0 text-right text-sm tabular-nums">
        <span className="font-semibold">{puntos}</span>
        <span className="text-[var(--color-muted-foreground)]">/{maximo}</span>
      </div>
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-[var(--color-muted-foreground)]">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {hint ? (
        <p className="text-xs text-[var(--color-muted-foreground)]">{hint}</p>
      ) : null}
    </div>
  );
}
