// Tablas de descuentos de ley de El Salvador. Estáticas: se actualizan a mano (no hay actualización automática).
// Único lugar donde viven estos valores; los cálculos están en src/utils/descuentos.ts.

// ISSS: 3% del salario, cotizando como máximo sobre $1,000 mensuales (descuento máximo $30)
export const ISSS = { porcentaje: 0.03, topeSalarioMensual: 1000 };

// AFP: 7.25% del salario (aporte del trabajador)
export const AFP = { porcentaje: 0.0725 };

// Renta por servicios profesionales o trabajo sin relación laboral: retención fija del 10% sobre el
// monto bruto, sin tabla ni deducción de ISSS y AFP (Ley de Impuesto sobre la Renta, Art. 156)
export const RENTA_SERVICIOS = { porcentaje: 0.1 };

// Renta: tabla de retención mensual (Ministerio de Hacienda, Decreto Ejecutivo No. 10, vigente desde mayo 2025).
// Se aplica sobre el salario menos ISSS y AFP. impuesto = cuotaFija + (base − sobreExceso) × porcentaje
export const TABLA_RENTA_MENSUAL = [
  { desde: 0.01, hasta: 550.0, porcentaje: 0, sobreExceso: 0, cuotaFija: 0 },
  { desde: 550.01, hasta: 895.24, porcentaje: 0.1, sobreExceso: 550.0, cuotaFija: 17.67 },
  { desde: 895.25, hasta: 2038.1, porcentaje: 0.2, sobreExceso: 895.24, cuotaFija: 60.0 },
  { desde: 2038.11, hasta: Infinity, porcentaje: 0.3, sobreExceso: 2038.1, cuotaFija: 288.57 },
];
