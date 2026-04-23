import { describe, expect, it } from 'vitest';

import { bonusPorNivel, determinarNivel } from '@/lib/calculo';
import { ISIDRO, NYAM } from './fixtures';

describe('Niveles — umbrales', () => {
  const casos: Array<[number, ReturnType<typeof determinarNivel>]> = [
    [0, 'sin_nivel'],
    [39, 'sin_nivel'],
    [40, 'bronce'],
    [59, 'bronce'],
    [60, 'plata'],
    [74, 'plata'],
    [75, 'oro'],
    [89, 'oro'],
    [90, 'platino'],
    [100, 'platino'],
  ];

  it.each(casos)('%s pts → %s', (pts, esperado) => {
    expect(determinarNivel(pts)).toBe(esperado);
  });
});

describe('Bonus por nivel y local', () => {
  it('Isidro — Plata = 200 €', () => {
    expect(bonusPorNivel('plata', ISIDRO)).toBe(200);
  });

  it('Isidro — Platino = 500 €', () => {
    expect(bonusPorNivel('platino', ISIDRO)).toBe(500);
  });

  it('Nyam — Oro = 275 €', () => {
    expect(bonusPorNivel('oro', NYAM)).toBe(275);
  });

  it('sin_nivel = 0 € para cualquier local', () => {
    expect(bonusPorNivel('sin_nivel', ISIDRO)).toBe(0);
    expect(bonusPorNivel('sin_nivel', NYAM)).toBe(0);
  });
});
