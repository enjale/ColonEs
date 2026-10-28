// Cálculo de descuentos de ley (HU02). Funciones puras, sin dependencias de la UI.
import { AFP, ISSS, RENTA_SERVICIOS, TABLA_RENTA_MENSUAL } from '@/constants/tablasLey';

export type Modalidad = 'semanal' | 'quincenal' | 'mensual';

export const MODALIDADES: Modalidad[] = ['semanal', 'quincenal', 'mensual'];

// Cómo se retiene la renta: por tramos (asalariado) o 10% fijo (servicios profesionales)
export type TipoRenta = 'tramos' | 'fija';

export const TIPOS_RENTA: TipoRenta[] = ['tramos', 'fija'];

// Qué descuentos le aplican al usuario; se calculan solo los marcados.
// Sin tipoRenta (perfiles guardados antes de existir la opción) se calcula por tramos.
export type DescuentosAplicables = { isss: boolean; afp: boolean; renta: boolean; tipoRenta?: TipoRenta };

// "según tramo" o "10% fijo", para etiquetas del desglose
export function textoTipoRenta(tipo: TipoRenta = 'tramos'): string {
  return tipo === 'fija' ? '10% fijo' : 'según tramo';
}

export type Desglose = { bruto: number; isss: number; afp: number; renta: number; total: number; neto: number };

const redondear = (monto: number) => Math.round(monto * 100) / 100;

// Períodos de pago que caben en un mes: el salario mensual se divide entre este valor
const PERIODOS_POR_MES: Record<Modalidad, number> = { mensual: 1, quincenal: 2, semanal: 52 / 12 };

export function rentaMensual(baseGravada: number): number {
  const tramo = TABLA_RENTA_MENSUAL.find((t) => baseGravada <= t.hasta);
  if (!tramo || tramo.porcentaje === 0) return 0;
  return tramo.cuotaFija + (baseGravada - tramo.sobreExceso) * tramo.porcentaje;
}

// Descuentos sin redondear de un mes completo
function descuentosMensuales(brutoMensual: number, aplica: DescuentosAplicables) {
  const isss = aplica.isss ? Math.min(brutoMensual, ISSS.topeSalarioMensual) * ISSS.porcentaje : 0;
  const afp = aplica.afp ? brutoMensual * AFP.porcentaje : 0;
  const renta = !aplica.renta
    ? 0
    : aplica.tipoRenta === 'fija'
    ? brutoMensual * RENTA_SERVICIOS.porcentaje
    : rentaMensual(brutoMensual - isss - afp);
  return { isss, afp, renta };
}

// Desglose por período de pago. Cada monto va redondeado a centavos y el total es la suma
// de los redondeados, para que total = ISSS + AFP + renta y neto = bruto − total (CA02, CA03)
export function calcularDesglose(brutoMensual: number, modalidad: Modalidad, aplica: DescuentosAplicables): Desglose {
  const periodos = PERIODOS_POR_MES[modalidad];
  const mensual = descuentosMensuales(brutoMensual, aplica);
  const bruto = redondear(brutoMensual / periodos);
  const isss = redondear(mensual.isss / periodos);
  const afp = redondear(mensual.afp / periodos);
  const renta = redondear(mensual.renta / periodos);
  const total = redondear(isss + afp + renta);
  return { bruto, isss, afp, renta, total, neto: redondear(bruto - total) };
}

// "por quincena", "por semana", "al mes" para etiquetas del desglose
export function textoPorPeriodo(modalidad: Modalidad): string {
  return { semanal: 'por semana', quincenal: 'por quincena', mensual: 'al mes' }[modalidad];
}

export function nombreModalidad(modalidad: Modalidad): string {
  return { semanal: 'Pago semanal', quincenal: 'Pago quincenal', mensual: 'Pago mensual' }[modalidad];
}
