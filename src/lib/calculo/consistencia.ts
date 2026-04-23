// Bonus de consistencia trimestral.
// Si el local alcanza Bronce o superior los 3 meses consecutivos y los 3
// tienen activado el bonus (condiciones mínimas OK), cobra 1 mes extra al
// nivel más bajo de los 3.

import { bonusPorNivel, nivelIndex, nivelMinimo } from './niveles';
import type { CalculoMensual, ConsistenciaResultado, LocalConfig } from './types';

export function calcularConsistencia(
  tresMeses: CalculoMensual[],
  local: LocalConfig,
): ConsistenciaResultado {
  if (tresMeses.length !== 3) {
    return {
      elegible: false,
      bonusExtra: 0,
      nivelReferencia: null,
      motivo: 'Se necesitan exactamente 3 meses para calcular la consistencia.',
    };
  }

  const algunoNoActivado = tresMeses.some((m) => !m.activado);
  if (algunoNoActivado) {
    return {
      elegible: false,
      bonusExtra: 0,
      nivelReferencia: null,
      motivo:
        'Alguno de los 3 meses no cumple las condiciones mínimas. El bonus de consistencia requiere que los 3 estén activados.',
    };
  }

  const algunoBajoBronce = tresMeses.some(
    (m) => nivelIndex(m.nivel) < nivelIndex('bronce'),
  );
  if (algunoBajoBronce) {
    return {
      elegible: false,
      bonusExtra: 0,
      nivelReferencia: null,
      motivo:
        'Alguno de los 3 meses quedó por debajo de Bronce. El bonus requiere Bronce o superior los 3 meses.',
    };
  }

  const referencia = nivelMinimo(tresMeses.map((m) => m.nivel));
  const bonusExtra = bonusPorNivel(referencia, local);

  return {
    elegible: true,
    bonusExtra,
    nivelReferencia: referencia,
    motivo: `Los 3 meses en Bronce o superior. Bonus extra = 1 mes al nivel más bajo del trimestre (${referencia}).`,
  };
}
