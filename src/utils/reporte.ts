// Reporte de cierre mensual (HU10), su versión HTML para el PDF y la hoja de gastos para Excel (HU12).
// Funciones puras, sin dependencias de la UI.
import { Categoria, categorias } from '@/data/maqueta';
import { NOMBRES_MESES, textoAFecha } from './fechas';
import { formatearFecha, formatoMonto } from './formato';
import { calcularResumen, enRango } from './resumen';
import { Hoja } from './xlsx';

type ConFecha = { monto: number; fecha: string };
type GastoBase = ConFecha & { nombre: string; categoria: Categoria; estado: 'pagado' | 'pendiente' };
type AhorroBase = ConFecha & { estado?: 'aplicado' | 'programado' };

export type ReporteMensual = {
  mes: number;
  anio: number;
  // Reportes guardados antes de mostrar el desglose del salario no traen bruto ni descuentos
  salarioBruto?: number;
  descuentosLey?: number;
  salarioNeto: number;
  ingresosExtra: number;
  ingresos: number;
  gastado: number;
  pendientes: number;
  ahorro: number;
  saldoFinal: number;
  porCategoria: { categoria: Categoria; monto: number }[];
  listaPendientes: { nombre: string; monto: number; fecha: string }[];
};

const redondear = (monto: number) => Math.round(monto * 100) / 100;

// Clave del documento del reporte: "2026-10"
export function claveReporte(mes: number, anio: number): string {
  return `${anio}-${String(mes + 1).padStart(2, '0')}`;
}

// Usa el mismo cálculo que el panel de inicio para que el saldo final coincida (CA02).
// `salarioMensual` es el desglose mensual del perfil: los ingresos usan el neto porque los
// descuentos de ley se retienen antes del pago; el bruto se muestra para explicar el neto.
export function calcularReporteMensual(datos: {
  salarioMensual: { bruto: number; neto: number };
  ingresosExtra: ConFecha[];
  gastos: GastoBase[];
  ahorros: AhorroBase[];
  mes: number;
  anio: number;
}): ReporteMensual {
  const { mes, anio, salarioMensual } = datos;
  const inicio = new Date(anio, mes, 1);
  const fin = new Date(anio, mes + 1, 0);
  const resumen = calcularResumen({
    salarioNeto: salarioMensual.neto,
    ingresosExtra: datos.ingresosExtra,
    gastos: datos.gastos,
    ahorros: datos.ahorros,
    inicio,
    fin,
  });
  const gastosMes = datos.gastos.filter((g) => enRango(g.fecha, inicio, fin));

  const agrupado: Partial<Record<Categoria, number>> = {};
  for (const g of gastosMes) {
    if (g.estado === 'pagado') agrupado[g.categoria] = (agrupado[g.categoria] ?? 0) + g.monto;
  }
  const porCategoria = (Object.entries(agrupado) as [Categoria, number][])
    .map(([categoria, monto]) => ({ categoria, monto: redondear(monto) }))
    .filter((p) => p.monto > 0)
    .sort((a, b) => b.monto - a.monto);

  const listaPendientes = gastosMes
    .filter((g) => g.estado === 'pendiente')
    .sort((a, b) => (textoAFecha(a.fecha)?.getTime() ?? 0) - (textoAFecha(b.fecha)?.getTime() ?? 0))
    .map((g) => ({ nombre: g.nombre, monto: g.monto, fecha: g.fecha }));

  return {
    mes,
    anio,
    salarioBruto: redondear(salarioMensual.bruto),
    descuentosLey: redondear(salarioMensual.bruto - salarioMensual.neto),
    salarioNeto: redondear(salarioMensual.neto),
    ingresosExtra: redondear(resumen.ingresos - salarioMensual.neto),
    ingresos: resumen.ingresos,
    gastado: resumen.gastado,
    pendientes: resumen.pendientes,
    ahorro: resumen.ahorro,
    saldoFinal: resumen.saldo,
    porCategoria,
    listaPendientes,
  };
}

// true si el reporte guardado tiene los mismos totales, categorías y pendientes que el actual.
// Se arma la comparación campo por campo: Firestore devuelve las claves de cada objeto en
// orden alfabético, así que comparar el objeto tal cual daría siempre "distinto".
export function reporteAlDia(guardado: ReporteMensual, actual: ReporteMensual): boolean {
  const contenido = (r: ReporteMensual) =>
    JSON.stringify([
      r.ingresos,
      r.gastado,
      r.pendientes,
      r.ahorro,
      r.saldoFinal,
      (r.porCategoria ?? []).map((p) => [p.categoria, p.monto]),
      (r.listaPendientes ?? []).map((p) => [p.nombre, p.monto, p.fecha]),
    ]);
  return contenido(guardado) === contenido(actual);
}

export function tieneMovimientos(r: ReporteMensual): boolean {
  return r.ingresosExtra > 0 || r.gastado > 0 || r.pendientes > 0 || r.ahorro > 0;
}

// Hoja de Excel con los gastos del mes (HU12): nombre, categoría, monto, fecha y estado.
// null si no hay gastos, para avisar en lugar de generar un archivo vacío (CA04).
export function hojaGastosDelMes(gastos: GastoBase[], mes: number, anio: number): Hoja | null {
  const inicio = new Date(anio, mes, 1);
  const fin = new Date(anio, mes + 1, 0);
  const delMes = gastos
    .map((g) => ({ ...g, dia: textoAFecha(g.fecha) }))
    .filter((g): g is typeof g & { dia: Date } => g.dia !== null && g.dia >= inicio && g.dia <= fin)
    .sort((a, b) => a.dia.getTime() - b.dia.getTime());
  if (delMes.length === 0) return null;

  // Totales como fórmulas sobre las filas de datos (2 a ultima): si el usuario edita un monto o
  // un estado en la hoja, se recalculan. `valor` es el resultado ya calculado por la app.
  const ultima = delMes.length + 1;
  const montos = `C2:C${ultima}`;
  const estados = `E2:E${ultima}`;
  const suma = (estado?: 'pagado' | 'pendiente') =>
    redondear(delMes.filter((g) => !estado || g.estado === estado).reduce((total, g) => total + g.monto, 0));

  return {
    nombre: `Gastos ${NOMBRES_MESES[mes]} ${anio}`,
    encabezados: ['Nombre', 'Categoría', 'Monto', 'Fecha', 'Estado'],
    filas: delMes.map((g) => [
      g.nombre,
      categorias[g.categoria]?.nombre ?? 'Otros',
      g.monto,
      g.dia,
      g.estado === 'pagado' ? 'Pagado' : 'Pendiente',
    ]),
    totales: [
      ['Total pagado', null, { formula: `SUMIF(${estados},"Pagado",${montos})`, valor: suma('pagado') }],
      ['Total pendiente', null, { formula: `SUMIF(${estados},"Pendiente",${montos})`, valor: suma('pendiente') }],
      ['Total del mes', null, { formula: `SUM(${montos})`, valor: suma() }],
    ],
    anchos: [32, 18, 14, 14, 12],
  };
}

const escaparHtml = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Documento HTML del reporte para convertirlo en PDF. Usa la paleta de la app en modo claro.
export function reporteAHtml(r: ReporteMensual, nombre: string, generado: Date): string {
  const titulo = `${NOMBRES_MESES[r.mes]} ${r.anio}`;
  const fila = (etiqueta: string, valor: string, clase = '') =>
    `<tr class="${clase}"><td>${escaparHtml(etiqueta)}</td><td class="monto">${valor}</td></tr>`;

  const categoriasHtml = r.porCategoria.length
    ? r.porCategoria.map((p) => fila(categorias[p.categoria]?.nombre ?? 'Otros', formatoMonto(p.monto))).join('')
    : '<tr><td class="vacio" colspan="2">Sin gastos pagados este mes.</td></tr>';
  const pendientesHtml = r.listaPendientes.length
    ? r.listaPendientes.map((p) => fila(`${p.nombre} · ${p.fecha}`, formatoMonto(p.monto))).join('')
    : '<tr><td class="vacio" colspan="2">Sin pagos pendientes.</td></tr>';

  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Reporte ${escaparHtml(titulo)}</title>
<style>
  @page { size: A4; margin: 24mm 18mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, Roboto, "Segoe UI", Helvetica, Arial, sans-serif; color: #0F172A; font-size: 12pt; margin: 0; }
  .encabezado { background: linear-gradient(135deg, #3368A0, #66A3BF); color: #fff; border-radius: 14px; padding: 20px 24px; }
  .encabezado small { opacity: .85; }
  .encabezado h1 { margin: 4px 0 2px; font-size: 22pt; }
  .saldo { margin-top: 14px; font-size: 26pt; font-weight: 800; }
  h2 { font-size: 13pt; margin: 22px 0 6px; color: #3368A0; }
  h2.pendiente { color: #B45309; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 7px 4px; border-bottom: 1px solid #E2E8F0; }
  .monto { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .subtotal td { font-weight: 700; border-top: 1px solid #94A3B8; }
  .total td { font-weight: 800; border-bottom: none; border-top: 2px solid #0F172A; }
  .ingreso .monto { color: #059669; }
  .negativo .monto { color: #DC2626; }
  .vacio { color: #64748B; }
  footer { margin-top: 28px; color: #64748B; font-size: 9pt; }
</style></head>
<body>
  <div class="encabezado">
    <small>Colón-ES · Reporte de cierre mensual</small>
    <h1>${escaparHtml(titulo)}</h1>
    <small>${escaparHtml(nombre)}</small>
    <div class="saldo">${formatoMonto(r.saldoFinal)}</div>
    <small>Saldo final del mes</small>
  </div>

  <h2>Resumen</h2>
  <table>
    ${fila('Salario bruto', formatoMonto(r.salarioBruto ?? 0))}
    ${fila('Descuentos de ley', formatoMonto(-(r.descuentosLey ?? 0)))}
    ${fila('Salario neto', formatoMonto(r.salarioNeto))}
    ${fila('Ingresos extra', formatoMonto(r.ingresosExtra))}
    ${fila('Ingresos totales', formatoMonto(r.ingresos), 'subtotal ingreso')}
    ${fila('Gastos pagados', formatoMonto(-r.gastado))}
    ${fila('Ahorro del mes', formatoMonto(-r.ahorro))}
    ${fila('Saldo final', formatoMonto(r.saldoFinal), r.saldoFinal <= 0 ? 'total negativo' : 'total')}
  </table>

  <h2>Gastos por categoría</h2>
  <table>${categoriasHtml}</table>

  <h2 class="pendiente">Pagos pendientes · ${formatoMonto(r.pendientes)}</h2>
  <table>${pendientesHtml}</table>

  <footer>
    Generado el ${escaparHtml(formatearFecha(generado))}. Saldo final = ingresos totales − gastos pagados − ahorro del mes.
    Los pagos pendientes no restan del saldo hasta marcarse como pagados.
  </footer>
</body></html>`;
}
