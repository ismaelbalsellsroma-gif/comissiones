'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { mesCorto } from '@/lib/format';

type Punto = { ano: number; mes: number; total: number; bonus: number };

export function EvolucionChart({ data }: { data: Punto[] }) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-[var(--color-muted-foreground)]">
        Aún no hay meses suficientes para mostrar evolución.
      </p>
    );
  }

  const rows = data.map((p) => ({
    label: `${mesCorto(p.mes)}`,
    Puntos: p.total,
    ano: p.ano,
    mes: p.mes,
  }));

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis
            dataKey="label"
            stroke="var(--color-muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[0, 100]}
            stroke="var(--color-muted-foreground)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            ticks={[0, 40, 60, 75, 90, 100]}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--color-card)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          <ReferenceLine y={40} stroke="#d97706" strokeDasharray="3 3" />
          <ReferenceLine y={60} stroke="#64748b" strokeDasharray="3 3" />
          <ReferenceLine y={75} stroke="#ca8a04" strokeDasharray="3 3" />
          <ReferenceLine y={90} stroke="#0891b2" strokeDasharray="3 3" />
          <Bar dataKey="Puntos" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
