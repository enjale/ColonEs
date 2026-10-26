// Datos de ejemplo de la maqueta (perfil quincenal · Quincena 1 de octubre 2026).
// Valores fijos copiados del prototipo; aún no hay cálculos ni base de datos.
import { IoniconsIconName } from '@react-native-vector-icons/ionicons';

import { coloresCategoria } from '@/theme/colores';

export type Categoria =
  | 'alimentacion'
  | 'transporte'
  | 'servicios'
  | 'salud'
  | 'entretenimiento'
  | 'educacion'
  | 'otros';

export type EstadoGasto = 'pagado' | 'pendiente';

// Los colores de cada categoría están en src/theme/colores.ts
export const categorias: Record<Categoria, { nombre: string; icono: IoniconsIconName; fondo: string; texto: string }> = {
  alimentacion: { nombre: 'Alimentación', icono: 'restaurant-outline', ...coloresCategoria.alimentacion },
  transporte: { nombre: 'Transporte', icono: 'car-outline', ...coloresCategoria.transporte },
  servicios: { nombre: 'Servicios', icono: 'flash-outline', ...coloresCategoria.servicios },
  salud: { nombre: 'Salud', icono: 'medkit-outline', ...coloresCategoria.salud },
  entretenimiento: { nombre: 'Entretenimiento', icono: 'film-outline', ...coloresCategoria.entretenimiento },
  educacion: { nombre: 'Educación', icono: 'school-outline', ...coloresCategoria.educacion },
  otros: { nombre: 'Otros', icono: 'pricetag-outline', ...coloresCategoria.otros },
};

export const periodo = {
  nombre: 'Quincena 1 · octubre 2026',
  modalidad: 'Quincenal',
  rango: 'Del 1 al 15 de octubre',
  rangoCorto: '1–15 oct 2026',
  dia: 12,
  diasTotales: 15,
  proximoPago: 'Próximo pago: 15 oct · faltan 3 días · luego Quincena 2 (16–31 oct)',
};

export const resumen = {
  saldo: 274.07,
  ingresos: 642.72,
  gastado: 318.65,
  pendientes: 115.0,
  ahorro: 50.0,
};

export type Gasto = {
  id: string;
  nombre: string;
  categoria: Categoria;
  monto: number;
  fecha: string;
  estado: EstadoGasto;
  recurrente?: string;
};

export const gastos: Gasto[] = [
  { id: '1', nombre: 'Internet', categoria: 'servicios', monto: 30, fecha: '11 oct 2026', estado: 'pendiente', recurrente: 'Mensual' },
  { id: '2', nombre: 'Gasolina', categoria: 'transporte', monto: 40, fecha: '10 oct 2026', estado: 'pagado' },
  { id: '3', nombre: 'Cine', categoria: 'entretenimiento', monto: 12, fecha: '9 oct 2026', estado: 'pagado' },
  { id: '4', nombre: 'Almuerzos de la semana', categoria: 'alimentacion', monto: 64, fecha: '8 oct 2026', estado: 'pagado' },
  { id: '5', nombre: 'Farmacia', categoria: 'salud', monto: 18.4, fecha: '6 oct 2026', estado: 'pagado' },
  { id: '6', nombre: 'Cuota universidad', categoria: 'educacion', monto: 85, fecha: '5 oct 2026', estado: 'pendiente', recurrente: 'Mensual' },
  { id: '7', nombre: 'Pasaje de bus', categoria: 'transporte', monto: 25, fecha: '3 oct 2026', estado: 'pagado' },
  { id: '8', nombre: 'Supermercado', categoria: 'alimentacion', monto: 120.5, fecha: '2 oct 2026', estado: 'pagado' },
  { id: '9', nombre: 'Energía eléctrica', categoria: 'servicios', monto: 38.75, fecha: '1 oct 2026', estado: 'pagado', recurrente: 'Mensual' },
];

export const ingresosExtra = [{ id: '1', nombre: 'Comisión por ventas', monto: 150, fecha: '10 oct 2026' }];

export const presupuestos: { categoria: Categoria; gastado: number; limite: number | null }[] = [
  { categoria: 'entretenimiento', gastado: 12, limite: 10 },
  { categoria: 'alimentacion', gastado: 184.5, limite: 230 },
  { categoria: 'transporte', gastado: 65, limite: 100 },
  { categoria: 'servicios', gastado: 38.75, limite: 100 },
  { categoria: 'salud', gastado: 18.4, limite: 50 },
  { categoria: 'educacion', gastado: 0, limite: null },
  { categoria: 'otros', gastado: 0, limite: null },
];

export const recurrentes: { id: string; nombre: string; categoria: Categoria; monto: number; detalle: string; activo: boolean }[] = [
  { id: '1', nombre: 'Energía eléctrica', categoria: 'servicios', monto: 38.75, detalle: 'Mensual · día 1 · próximo 1 nov', activo: true },
  { id: '2', nombre: 'Cuota universidad', categoria: 'educacion', monto: 85, detalle: 'Mensual · día 5 · próximo 5 nov', activo: true },
  { id: '3', nombre: 'Internet', categoria: 'servicios', monto: 30, detalle: 'Mensual · día 11 · próximo 11 nov', activo: true },
  { id: '4', nombre: 'Agua potable', categoria: 'servicios', monto: 15, detalle: 'Mensual · día 20 · próximo 20 oct', activo: true },
  { id: '5', nombre: 'Plan de celular', categoria: 'servicios', monto: 20, detalle: 'Mensual · día 25 · próximo 25 oct', activo: true },
];

export const descuentos = {
  bruto: 600,
  isss: 15,
  afp: 43.5,
  renta: 48.78,
  total: 107.28,
  neto: 492.72,
};

export const aportesAhorro = [
  { id: '1', fecha: '1 oct 2026', monto: 50 },
  { id: '2', fecha: '16 sep 2026', monto: 50 },
  { id: '3', fecha: '1 sep 2026', monto: 50 },
];

export type MarcaDia = 'pagado' | 'pendiente' | 'programado' | 'ingreso';

// Octubre 2026 empieza en jueves (columna 4 con semana D–S)
export const marcasOctubre: Record<number, MarcaDia[]> = {
  1: ['pagado', 'programado'],
  2: ['pagado'],
  3: ['pagado'],
  5: ['pendiente'],
  6: ['pagado'],
  8: ['pagado'],
  9: ['pagado'],
  10: ['pagado', 'ingreso'],
  11: ['pendiente'],
  15: ['ingreso'],
  16: ['programado'],
  20: ['programado'],
  25: ['programado'],
  31: ['ingreso'],
};

export const proximosPagos: { nombre: string; detalle: string; monto: number; vencido: boolean }[] = [
  { nombre: 'Cuota universidad', detalle: 'Vencido · 5 oct', monto: 85, vencido: true },
  { nombre: 'Internet', detalle: 'Vencido · 11 oct', monto: 30, vencido: true },
  { nombre: 'Agua potable', detalle: 'En 8 días · 20 oct', monto: 15, vencido: false },
  { nombre: 'Plan de celular', detalle: 'En 13 días · 25 oct', monto: 20, vencido: false },
];

export const historial = {
  meses: ['Septiembre 2026', 'Agosto 2026'],
  seleccionado: {
    mes: 'Septiembre 2026',
    saldo: 143.14,
    ingresos: 1085.44,
    gastos: 842.3,
    pendientes: 0,
    ahorro: 100,
    porCategoria: [
      { categoria: 'alimentacion' as Categoria, monto: 310.2 },
      { categoria: 'educacion' as Categoria, monto: 170 },
      { categoria: 'servicios' as Categoria, monto: 140.5 },
      { categoria: 'transporte' as Categoria, monto: 95 },
      { categoria: 'salud' as Categoria, monto: 60 },
      { categoria: 'entretenimiento' as Categoria, monto: 46.6 },
      { categoria: 'otros' as Categoria, monto: 20 },
    ],
  },
};
