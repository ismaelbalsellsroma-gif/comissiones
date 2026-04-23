// Mensajes accionables: cuando un KPI no está cumplido pero está cerca, o
// cuando una decisión concreta desbloquearía un salto de nivel o de bonus.
// Todas las funciones son puras: reciben datos + cálculo + local y devuelven
// un array de strings en castellano.

import { isNum } from './helpers';
import { bonusPorNivel, puntosAlSiguienteNivel } from './niveles';
import type { CalculoMensual, DatosMes, LocalConfig, Producto } from './types';

function fmtEuros(n: number): string {
  return new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

function fmtPct(n: number, dec = 1): string {
  return n.toFixed(dec).replace('.', ',');
}

export function generarMensajesAccionables(
  datos: DatosMes,
  productos: Producto[],
  calculo: CalculoMensual,
  local: LocalConfig,
): string[] {
  const mensajes: string[] = [];

  // Bloque A — Food cost
  const fc = calculo.puntos.bloqueA.detalle.foodCost;
  if (
    !fc.cumplido &&
    isNum(fc.valor) &&
    isNum(fc.objetivo) &&
    isNum(datos.facturacionTotal)
  ) {
    const reduccion = ((fc.valor - fc.objetivo) / 100) * datos.facturacionTotal;
    mensajes.push(
      `Food cost al ${fmtPct(fc.valor)}% vs objetivo ${fmtPct(fc.objetivo)}%. ` +
        `Reducir coste en ${fmtEuros(reduccion)} € te daría 20 pts.`,
    );
  }

  // Bloque A — Beverage cost
  const bc = calculo.puntos.bloqueA.detalle.beverageCost;
  if (
    !bc.cumplido &&
    isNum(bc.valor) &&
    isNum(bc.objetivo) &&
    isNum(datos.facturacionTotal)
  ) {
    const reduccion = ((bc.valor - bc.objetivo) / 100) * datos.facturacionTotal;
    mensajes.push(
      `Beverage cost al ${fmtPct(bc.valor)}% vs objetivo ${fmtPct(bc.objetivo)}%. ` +
        `Reducir coste en ${fmtEuros(reduccion)} € te daría 20 pts.`,
    );
  }

  // Bloque A — Gastos generales
  const gg = calculo.puntos.bloqueA.detalle.gastosGenerales;
  if (
    !gg.cumplido &&
    isNum(gg.valor) &&
    isNum(gg.objetivo) &&
    isNum(datos.facturacionTotal)
  ) {
    const reduccion = ((gg.valor - gg.objetivo) / 100) * datos.facturacionTotal;
    mensajes.push(
      `Gastos generales al ${fmtPct(gg.valor)}% vs objetivo ${fmtPct(gg.objetivo)}%. ` +
        `Reducir coste en ${fmtEuros(reduccion)} € te daría 5 pts.`,
    );
  }

  // Bloque B — Facturación escalonada
  const fact = datos.facturacionTotal;
  const pres = datos.presupuestoFacturacion;
  if (isNum(fact) && isNum(pres) && pres > 0) {
    const ratioPct = (fact / pres) * 100;
    if (ratioPct < 95) {
      const faltan = pres * 0.95 - fact;
      mensajes.push(
        `Facturación al ${fmtPct(ratioPct)}% del presupuesto. ` +
          `Te faltan ${fmtEuros(faltan)} € para llegar al 95% (+10 pts).`,
      );
    } else if (ratioPct < 100) {
      const faltan = pres - fact;
      mensajes.push(
        `Facturación al ${fmtPct(ratioPct)}% del presupuesto. ` +
          `Te faltan ${fmtEuros(faltan)} € para llegar al 100% (+5 pts).`,
      );
    } else if (ratioPct < 105) {
      const faltan = pres * 1.05 - fact;
      mensajes.push(
        `Facturación al ${fmtPct(ratioPct)}% del presupuesto. ` +
          `Te faltan ${fmtEuros(faltan)} € para llegar al 105% (+5 pts).`,
      );
    }
  }

  // Bloque B — Productos
  const prodDetalle = calculo.puntos.bloqueB.detalle.productos;
  if (isNum(prodDetalle.valor) && prodDetalle.valor < 5) {
    const faltan = Math.max(0, 4 - prodDetalle.valor);
    if (prodDetalle.valor < 4) {
      const prodFaltan = productos
        .filter((p) => !isNum(p.vendidos) || p.vendidos < p.objetivo)
        .map((p) => p.nombre);
      mensajes.push(
        `Solo ${prodDetalle.valor} productos cumplen su objetivo de unidades. ` +
          `Necesitas ${faltan} más (${prodFaltan.join(', ')}) para empezar a puntuar.`,
      );
    } else if (prodDetalle.valor === 4) {
      mensajes.push(`4 de 5 productos cumplen. Cumplir los 5 te da +5 pts extra.`);
    }
  }

  // Bloque C — Google
  const google = calculo.puntos.bloqueC.detalle.google;
  if (!google.cumplido) {
    const partes: string[] = [];
    if (isNum(google.valor) && isNum(google.objetivo) && google.valor < google.objetivo) {
      partes.push(
        `nota ${fmtPct(google.valor, 2)} vs objetivo ${fmtPct(google.objetivo, 2)}`,
      );
    }
    if (isNum(datos.resenasNuevas) && datos.resenasNuevas < local.minResenas) {
      const faltan = local.minResenas - datos.resenasNuevas;
      partes.push(
        `llevas ${datos.resenasNuevas} reseñas de ${local.minResenas} mínimas (faltan ${faltan})`,
      );
    }
    if (datos.resenasRespondidasATiempo === false) {
      partes.push('hay reseñas sin responder en <48h');
    }
    if (partes.length > 0) {
      mensajes.push(`Valoración Google no suma 5 pts: ${partes.join('; ')}.`);
    }
  }

  // Bloque C — Stock
  const stock = calculo.puntos.bloqueC.detalle.stock;
  if (!stock.cumplido && isNum(stock.valor)) {
    const faltan = 3 - stock.valor;
    mensajes.push(
      `Stock semanal entregado a tiempo ${stock.valor} semanas. ` +
        `Con ${faltan} semana${faltan === 1 ? '' : 's'} más llegas a 3 y ganas 10 pts.`,
    );
  }

  // Condiciones mínimas
  const cm = calculo.condicionesMinimas;
  if (!cm.todasOk) {
    if (!cm.facturacion.ok) {
      const valor = cm.facturacion.valor;
      if (isNum(valor)) {
        const faltan = cm.facturacion.minimo - valor;
        mensajes.push(
          `Facturación ${fmtEuros(valor)} € por debajo del mínimo ` +
            `${fmtEuros(cm.facturacion.minimo)} € (faltan ${fmtEuros(faltan)} €). ` +
            `Si no se cumple, el bonus del mes será 0 €.`,
        );
      } else {
        mensajes.push(
          `Introduce la facturación del mes para verificar el mínimo de ${fmtEuros(
            cm.facturacion.minimo,
          )} €.`,
        );
      }
    }
    if (!cm.beneficio.ok) {
      const valor = cm.beneficio.valor;
      if (isNum(valor)) {
        mensajes.push(
          `Beneficio ${fmtEuros(valor)} €. Si queda negativo, el bonus del mes será 0 €.`,
        );
      } else {
        mensajes.push(
          'Falta introducir el beneficio del mes para confirmar la activación del bonus.',
        );
      }
    }
  }

  // Salto de nivel
  const total = calculo.puntos.total;
  const { siguiente, faltan } = puntosAlSiguienteNivel(total);
  if (cm.todasOk && siguiente) {
    const bonusAhora = calculo.bonus;
    const bonusSiguiente = bonusPorNivel(siguiente, local);
    const delta = bonusSiguiente - bonusAhora;
    const actual = calculo.nivel === 'sin_nivel' ? '0 €' : `${fmtEuros(bonusAhora)} €`;
    mensajes.push(
      `Con los datos actuales cierras el mes en ${nombreNivel(calculo.nivel)} con ${actual}. ` +
        `Te faltan ${faltan} puntos para ${nombreNivel(siguiente)} (+${fmtEuros(delta)} €).`,
    );
  }

  return mensajes;
}

function nombreNivel(n: string): string {
  switch (n) {
    case 'sin_nivel':
      return 'Sin nivel';
    case 'bronce':
      return 'Bronce';
    case 'plata':
      return 'Plata';
    case 'oro':
      return 'Oro';
    case 'platino':
      return 'Platino';
    default:
      return n;
  }
}
