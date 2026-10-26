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



// Período en curso según la modalidad de pago (HU13). Quincenal: 1–15 y 16–fin de mes;
// semanal: lunes a domingo; mensual: mes calendario. El pago cae el último día del período.
export type PeriodoEnCurso = {
  inicio: Date;
  fin: Date;
  nombre: string;
  modalidad: string;
  rango: string;
  dia: number;
  diasTotales: number;
  proximoPago: string;
  // "de la quincena", "de la semana", "del mes"
  sufijo: string;
};

const MESES_LARGOS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];
const UN_DIA = 24 * 60 * 60 * 1000;

export function calcularPeriodoEnCurso(
  modalidad: Modalidad = 'quincenal',
  fechaActual: Date = new Date(),
): PeriodoEnCurso {
  const anio = fechaActual.getFullYear();
  const mes = fechaActual.getMonth();
  const dia = fechaActual.getDate();
  const ultimoDia = new Date(anio, mes + 1, 0).getDate();
  const mesLargo = MESES_LARGOS[mes];

  let inicio: Date;
  let fin: Date;
  let nombre: string;
  if (modalidad === 'quincenal') {
    const esQ1 = dia <= 15;
    inicio = new Date(anio, mes, esQ1 ? 1 : 16);
    fin = new Date(anio, mes, esQ1 ? 15 : ultimoDia);
    nombre = `Quincena ${esQ1 ? 1 : 2} · ${mesLargo} ${anio}`;
  } else if (modalidad === 'semanal') {
    const desdeLunes = (fechaActual.getDay() + 6) % 7;
    inicio = new Date(anio, mes, dia - desdeLunes);
    fin = new Date(anio, mes, dia - desdeLunes + 6);
    nombre = `Semana · ${MESES_LARGOS[inicio.getMonth()]} ${inicio.getFullYear()}`;
  } else {
    inicio = new Date(anio, mes, 1);
    fin = new Date(anio, mes, ultimoDia);
    nombre = `Mes · ${mesLargo} ${anio}`;
  }

  const hoy = new Date(anio, mes, dia);
  const diasTotales = Math.round((fin.getTime() - inicio.getTime()) / UN_DIA) + 1;
  const diaActual = Math.round((hoy.getTime() - inicio.getTime()) / UN_DIA) + 1;
  const faltan = diasTotales - diaActual;

  const rango =
    inicio.getMonth() === fin.getMonth()
      ? `Del ${inicio.getDate()} al ${fin.getDate()} de ${MESES_LARGOS[fin.getMonth()]}`
      : `Del ${inicio.getDate()} de ${MESES_LARGOS[inicio.getMonth()]} al ${fin.getDate()} de ${MESES_LARGOS[fin.getMonth()]}`;
  const diaPago = `${fin.getDate()} ${MESES[fin.getMonth()]}`;
  const proximoPago =
    faltan === 0
      ? `Hoy es día de pago · ${diaPago}`
      : `Próximo pago: ${diaPago} · ${faltan === 1 ? 'falta 1 día' : `faltan ${faltan} días`}`;

  return {
    inicio,
    fin,
    nombre,
    modalidad: { semanal: 'Semanal', quincenal: 'Quincenal', mensual: 'Mensual' }[modalidad],
    rango,
    dia: diaActual,
    diasTotales,
    proximoPago,
    sufijo: { semanal: 'de la semana', quincenal: 'de la quincena', mensual: 'del mes' }[modalidad],
  };
}
