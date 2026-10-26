// Cálculos del panel de inicio (HU05, HU07, HU13). Funciones puras, sin dependencias de la UI.
import { Categoria } from '@/data/maqueta';
import { textoAFecha } from './fechas';

type ConFecha = { monto: number; fecha: string; creado?: any };
type GastoBase = ConFecha & { categoria: Categoria; estado: 'pagado' | 'pendiente' };
type AhorroBase = ConFecha & { estado?: 'aplicado' | 'programado' };

export type Resumen = { ingresos: number; gastado: number; pendientes: number; ahorro: number; saldo: number };

export type AlertaPresupuesto = {
  categoria: Categoria;
  porcentaje: number;
  gastado: number;
  limite: number;
  superado: boolean;
};

const redondear = (monto: number) => Math.round(monto * 100) / 100;
const sumar = (lista: { monto: number }[]) => redondear(lista.reduce((total, m) => total + m.monto, 0));

export function enRango(fecha: string, inicio: Date, fin: Date): boolean {
  const d = textoAFecha(fecha);
  return d !== null && d >= inicio && d <= fin;
}

// Saldo disponible = ingresos del período − gastos pagados − ahorro aplicado (HU05).
// Los pendientes se informan aparte y no restan del saldo.
export function calcularResumen(datos: {
  salarioNeto: number;
  ingresosExtra: ConFecha[];
  gastos: GastoBase[];
  ahorros: AhorroBase[];
  inicio: Date;
  fin: Date;
}): Resumen {
  const { inicio, fin } = datos;
  const delPeriodo = <T extends ConFecha>(lista: T[]) => lista.filter((m) => enRango(m.fecha, inicio, fin));
  const gastos = delPeriodo(datos.gastos);

  const ingresos = redondear(datos.salarioNeto + sumar(delPeriodo(datos.ingresosExtra)));
  const gastado = sumar(gastos.filter((g) => g.estado === 'pagado'));
  const pendientes = sumar(gastos.filter((g) => g.estado === 'pendiente'));
  const ahorro = sumar(delPeriodo(datos.ahorros).filter((a) => (a.estado ?? 'aplicado') === 'aplicado'));

  return { ingresos, gastado, pendientes, ahorro, saldo: redondear(ingresos - gastado - ahorro) };
}

// Gastos pagados del mes sumados por categoría (HU06). Los pendientes no consumen presupuesto.
export function gastadoPorCategoria(gastos: GastoBase[], mes: number, anio: number): Partial<Record<Categoria, number>> {
  const inicio = new Date(anio, mes, 1);
  const fin = new Date(anio, mes + 1, 0);
  const total: Partial<Record<Categoria, number>> = {};
  for (const g of gastos) {
    if (g.estado === 'pagado' && enRango(g.fecha, inicio, fin)) {
      total[g.categoria] = redondear((total[g.categoria] ?? 0) + g.monto);
    }
  }
  return total;
}

// Alertas de presupuesto del mes (HU07): ≥ 80% alerta, > 100% superado. Solo cuentan los gastos
// pagados; una categoría sin límite no genera alerta. Primero las superadas, luego por porcentaje.
export function calcularAlertas(
  gastos: GastoBase[],
  limites: Partial<Record<Categoria, number>>,
  mes: number,
  anio: number,
): AlertaPresupuesto[] {
  const gastadoMes = gastadoPorCategoria(gastos, mes, anio);

  return (Object.entries(limites) as [Categoria, number][])
    .filter(([, limite]) => limite > 0)
    .map(([categoria, limite]) => {
      const gastado = gastadoMes[categoria] ?? 0;
      const porcentaje = Math.round((gastado / limite) * 100);
      return { categoria, porcentaje, gastado, limite, superado: gastado > limite };
    })
    .filter((a) => a.superado || a.porcentaje >= 80)
    .sort((a, b) => Number(b.superado) - Number(a.superado) || b.porcentaje - a.porcentaje);
}

// Gastos e ingresos extra mezclados, del más reciente al más antiguo
export function ultimosMovimientos<G extends ConFecha, I extends ConFecha>(
  gastos: G[],
  ingresos: I[],
  cantidad: number,
): ({ tipo: 'gasto'; dato: G } | { tipo: 'ingreso'; dato: I })[] {
  const tiempo = (m: ConFecha) => textoAFecha(m.fecha)?.getTime() ?? 0;
  const creado = (m: ConFecha) => m.creado?.toMillis?.() ?? 0;

  return [
    ...gastos.map((dato) => ({ tipo: 'gasto' as const, dato })),
    ...ingresos.map((dato) => ({ tipo: 'ingreso' as const, dato })),
  ]
    .sort((a, b) => tiempo(b.dato) - tiempo(a.dato) || creado(b.dato) - creado(a.dato))
    .slice(0, cantidad);
}
