const MESES_MAP: Record<string, number> = {
  ene: 0,
  feb: 1,
  mar: 2,
  abr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  ago: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dic: 11,
};

export const NOMBRES_MESES = [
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

export const NOMBRES_DIAS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];

export function desglosarFecha(fechaStr: string): { dia: number; mes: number; anio: number } | null {
  if (!fechaStr) return null;
  const limpio = fechaStr.trim().toLowerCase();

  // "10 oct 2026" o "10 oct"
  const partesTexto = limpio.split(/[\s-]+/);
  if (partesTexto.length >= 2) {
    const dia = parseInt(partesTexto[0], 10);
    const mesClave = partesTexto[1].slice(0, 3);
    const anio = partesTexto[2] ? parseInt(partesTexto[2], 10) : new Date().getFullYear();
    if (!isNaN(dia) && mesClave in MESES_MAP) {
      return { dia, mes: MESES_MAP[mesClave], anio };
    }
  }

  // "10/10/2026"
  const partesBarra = limpio.split('/');
  if (partesBarra.length === 3) {
    const dia = parseInt(partesBarra[0], 10);
    const mes = parseInt(partesBarra[1], 10) - 1;
    const anio = parseInt(partesBarra[2], 10);
    if (!isNaN(dia) && !isNaN(mes) && !isNaN(anio)) {
      return { dia, mes, anio };
    }
  }

  const d = new Date(fechaStr);
  if (!isNaN(d.getTime())) {
    return { dia: d.getDate(), mes: d.getMonth(), anio: d.getFullYear() };
  }

  return null;
}

export function extraerMesYAnio(
  fechaStr?: string,
  creadoTimestamp?: any,
): { mes: number; anio: number } | null {
  if (fechaStr) {
    const desglose = desglosarFecha(fechaStr);
    if (desglose) {
      return { mes: desglose.mes, anio: desglose.anio };
    }
    const limpio = fechaStr.trim().toLowerCase();
    for (const [clave, num] of Object.entries(MESES_MAP)) {
      if (limpio.includes(clave)) {
        const matchAnio = limpio.match(/\b(20\d\d)\b/);
        const anio = matchAnio ? parseInt(matchAnio[1], 10) : new Date().getFullYear();
        return { mes: num, anio };
      }
    }
  }

  if (creadoTimestamp?.toDate) {
    const d = creadoTimestamp.toDate();
    return { mes: d.getMonth(), anio: d.getFullYear() };
  }

  return null;
}


// "10 oct 2026" → Date a medianoche; null si el texto no es una fecha reconocible
export function textoAFecha(fechaStr: string): Date | null {
  const d = desglosarFecha(fechaStr);
  return d ? new Date(d.anio, d.mes, d.dia) : null;
}
