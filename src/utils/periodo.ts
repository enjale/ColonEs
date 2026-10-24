import { Modalidad } from './descuentos';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function obtenerPeriodoActual(modalidad: Modalidad = 'quincenal', fechaActual: Date = new Date()) {
  const dia = fechaActual.getDate();
  const mes = MESES[fechaActual.getMonth()];
  const anio = fechaActual.getFullYear();
  const ultimoDia = new Date(anio, fechaActual.getMonth() + 1, 0).getDate();

  if (modalidad === 'quincenal') {
    const esQ1 = dia <= 15;
    const nombre = esQ1 ? 'Quincena 1' : 'Quincena 2';
    const rangoCorto = esQ1 ? `1–15 ${mes} ${anio}` : `16–${ultimoDia} ${mes} ${anio}`;
    return {
      etiquetaPeriodo: `${nombre} · ${rangoCorto}`,
      textoIngresos: 'Ingresos de la quincena',
      subtituloNeto: `${nombre} · después de tus descuentos de ley`,
    };
  }

  if (modalidad === 'semanal') {
    const diaSemana = fechaActual.getDay();
    const difLunes = dia - (diaSemana === 0 ? 6 : diaSemana - 1);
    const lunes = new Date(anio, fechaActual.getMonth(), difLunes);
    const domingo = new Date(anio, fechaActual.getMonth(), difLunes + 6);
    const mesLunes = MESES[lunes.getMonth()];
    const mesDomingo = MESES[domingo.getMonth()];
    const rangoCorto =
      mesLunes === mesDomingo
        ? `${lunes.getDate()}–${domingo.getDate()} ${mesLunes} ${domingo.getFullYear()}`
        : `${lunes.getDate()} ${mesLunes} – ${domingo.getDate()} ${mesDomingo} ${domingo.getFullYear()}`;
    return {
      etiquetaPeriodo: `Semana actual · ${rangoCorto}`,
      textoIngresos: 'Ingresos de la semana',
      subtituloNeto: 'Semanal · después de tus descuentos de ley',
    };
  }

  // Mensual
  return {
    etiquetaPeriodo: `Mes · 1–${ultimoDia} ${mes} ${anio}`,
    textoIngresos: 'Ingresos del mes',
    subtituloNeto: 'Mensual · después de tus descuentos de ley',
  };
}

export function calcularProximoAporte(frecuencia: Modalidad = 'quincenal', fechaBase: Date = new Date()): string {
  const anio = fechaBase.getFullYear();
  const mes = fechaBase.getMonth();
  const dia = fechaBase.getDate();
  const ultimoDia = new Date(anio, mes + 1, 0).getDate();

  if (frecuencia === 'quincenal') {
    if (dia < 15) {
      return `15 ${MESES[mes]} ${anio}`;
    } else if (dia < ultimoDia) {
      return `${ultimoDia} ${MESES[mes]} ${anio}`;
    } else {
      const sigMes = mes === 11 ? 0 : mes + 1;
      const sigAnio = mes === 11 ? anio + 1 : anio;
      return `15 ${MESES[sigMes]} ${sigAnio}`;
    }
  }

  if (frecuencia === 'mensual') {
    if (dia < ultimoDia) {
      return `${ultimoDia} ${MESES[mes]} ${anio}`;
    } else {
      const sigMes = mes === 11 ? 0 : mes + 1;
      const sigAnio = mes === 11 ? anio + 1 : anio;
      const ultimoDiaSig = new Date(sigAnio, sigMes + 1, 0).getDate();
      return `${ultimoDiaSig} ${MESES[sigMes]} ${sigAnio}`;
    }
  }

  // Semanal: próximo viernes o 7 días
  const diasHastaViernes = (5 - fechaBase.getDay() + 7) % 7 || 7;
  const fViernes = new Date(anio, mes, dia + diasHastaViernes);
  return `${fViernes.getDate()} ${MESES[fViernes.getMonth()]} ${fViernes.getFullYear()}`;
}


