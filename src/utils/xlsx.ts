// Generador mínimo de archivos .xlsx (HU12) sin dependencias: un .xlsx es un ZIP con varios XML.
// Se usa ZIP sin compresión (método "store"), que Excel, Google Sheets y LibreOffice abren sin problema.
//
// Celdas: texto → cadena; número → monto con formato $#,##0.00; Date → fecha dd/mm/aaaa;
// Formula → fórmula de Excel con su valor ya calculado; null → celda vacía.

// La fórmula va en inglés y con comas (así la guarda Excel); `valor` se muestra en apps que no calculan
export type Formula = { formula: string; valor: number };

export type Celda = string | number | Date | Formula | null;

export type Hoja = {
  nombre: string;
  encabezados: string[];
  filas: Celda[][];
  // Filas en negrita después de una fila vacía (ej. totales)
  totales?: Celda[][];
  // Ancho de cada columna en caracteres
  anchos?: number[];
};

// Índices de estilo definidos en styles.xml (cellXfs)
const ESTILO = { normal: 0, negrita: 1, monto: 2, fecha: 3, montoNegrita: 4 };

const escaparXml = (texto: string) =>
  texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    // Caracteres de control no permitidos en XML
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

// 0 → A, 25 → Z, 26 → AA
function letraColumna(indice: number): string {
  let letra = '';
  for (let n = indice + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letra = String.fromCharCode(65 + ((n - 1) % 26)) + letra;
  }
  return letra;
}

// Excel cuenta los días desde el 30/12/1899
function serialFecha(fecha: Date): number {
  return (Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) - Date.UTC(1899, 11, 30)) / 86400000;
}

function celdaXml(valor: Celda, ref: string, negrita = false): string {
  if (valor === null) return '';
  if (valor instanceof Date) return `<c r="${ref}" s="${ESTILO.fecha}"><v>${serialFecha(valor)}</v></c>`;
  const estiloMonto = negrita ? ESTILO.montoNegrita : ESTILO.monto;
  if (typeof valor === 'number') return `<c r="${ref}" s="${estiloMonto}"><v>${valor}</v></c>`;
  if (typeof valor === 'object') {
    return `<c r="${ref}" s="${estiloMonto}"><f>${escaparXml(valor.formula)}</f><v>${valor.valor}</v></c>`;
  }
  const estilo = negrita ? ESTILO.negrita : ESTILO.normal;
  return `<c r="${ref}" s="${estilo}" t="inlineStr"><is><t xml:space="preserve">${escaparXml(valor)}</t></is></c>`;
}

function hojaXml(hoja: Hoja): string {
  // Encabezado en la fila 1, datos desde la 2, una fila vacía y luego los totales
  const inicioTotales = hoja.filas.length + 3;
  const filaXml = (fila: Celda[], numero: number, negrita: boolean) =>
    `<row r="${numero}">${fila.map((valor, col) => celdaXml(valor, `${letraColumna(col)}${numero}`, negrita)).join('')}</row>`;
  const filas = [
    filaXml(hoja.encabezados, 1, true),
    ...hoja.filas.map((fila, i) => filaXml(fila, i + 2, false)),
    ...(hoja.totales ?? []).map((fila, i) => filaXml(fila, inicioTotales + i, true)),
  ];
  const columnas = hoja.anchos?.length
    ? `<cols>${hoja.anchos.map((ancho, i) => `<col min="${i + 1}" max="${i + 1}" width="${ancho}" customWidth="1"/>`).join('')}</cols>`
    : '';
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    // Encabezado fijo al desplazarse
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    columnas +
    `<sheetData>${filas.join('')}</sheetData>` +
    '</worksheet>'
  );
}

const ESTILOS_XML =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts>' +
  '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
  '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
  '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="5">' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
  '<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
  '<xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>' +
  '</cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
  '</styleSheet>';

function libroXml(nombreHoja: string): string {
  // Excel limita el nombre de la hoja a 31 caracteres y prohíbe : \ / ? * [ ]
  const nombre = escaparXml(nombreHoja.replace(/[:\\/?*[\]]/g, ' ').slice(0, 31));
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    `<sheets><sheet name="${nombre}" sheetId="1" r:id="rId1"/></sheets>` +
    '</workbook>'
  );
}

const TIPOS_XML =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
  '<Default Extension="xml" ContentType="application/xml"/>' +
  '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
  '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
  '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
  '</Types>';

const RELACIONES_RAIZ =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
  '</Relationships>';

const RELACIONES_LIBRO =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
  '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
  '</Relationships>';

// ── ZIP sin compresión ─────────────────────────────────────────────────────

const TABLA_CRC = (() => {
  const tabla = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tabla[n] = c >>> 0;
  }
  return tabla;
})();

function crc32(datos: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < datos.length; i++) crc = TABLA_CRC[(crc ^ datos[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function utf8(texto: string): Uint8Array {
  return new TextEncoder().encode(texto);
}

function crearZip(archivos: { nombre: string; contenido: string }[]): Uint8Array {
  const partes: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let desplazamiento = 0;

  for (const archivo of archivos) {
    const nombre = utf8(archivo.nombre);
    const datos = utf8(archivo.contenido);
    const crc = crc32(datos);

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); // firma
    local.setUint16(4, 20, true); // versión necesaria
    local.setUint16(6, 0x0800, true); // nombres en UTF-8
    local.setUint16(8, 0, true); // sin compresión
    local.setUint16(10, 0, true); // hora
    local.setUint16(12, 0x21, true); // fecha 1/1/1980
    local.setUint32(14, crc, true);
    local.setUint32(18, datos.length, true);
    local.setUint32(22, datos.length, true);
    local.setUint16(26, nombre.length, true);
    local.setUint16(28, 0, true);
    partes.push(new Uint8Array(local.buffer), nombre, datos);

    const entrada = new DataView(new ArrayBuffer(46));
    entrada.setUint32(0, 0x02014b50, true);
    entrada.setUint16(4, 20, true); // versión que lo creó
    entrada.setUint16(6, 20, true);
    entrada.setUint16(8, 0x0800, true);
    entrada.setUint16(10, 0, true);
    entrada.setUint16(12, 0, true);
    entrada.setUint16(14, 0x21, true);
    entrada.setUint32(16, crc, true);
    entrada.setUint32(20, datos.length, true);
    entrada.setUint32(24, datos.length, true);
    entrada.setUint16(28, nombre.length, true);
    entrada.setUint32(42, desplazamiento, true); // dónde empieza su encabezado local
    central.push(new Uint8Array(entrada.buffer), nombre);

    desplazamiento += 30 + nombre.length + datos.length;
  }

  const tamanoCentral = central.reduce((total, p) => total + p.length, 0);
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, archivos.length, true);
  fin.setUint16(10, archivos.length, true);
  fin.setUint32(12, tamanoCentral, true);
  fin.setUint32(16, desplazamiento, true);

  const todo = [...partes, ...central, new Uint8Array(fin.buffer)];
  const resultado = new Uint8Array(todo.reduce((total, p) => total + p.length, 0));
  let posicion = 0;
  for (const parte of todo) {
    resultado.set(parte, posicion);
    posicion += parte.length;
  }
  return resultado;
}

export function crearXlsx(hoja: Hoja): Uint8Array {
  return crearZip([
    { nombre: '[Content_Types].xml', contenido: TIPOS_XML },
    { nombre: '_rels/.rels', contenido: RELACIONES_RAIZ },
    { nombre: 'xl/workbook.xml', contenido: libroXml(hoja.nombre) },
    { nombre: 'xl/_rels/workbook.xml.rels', contenido: RELACIONES_LIBRO },
    { nombre: 'xl/styles.xml', contenido: ESTILOS_XML },
    { nombre: 'xl/worksheets/sheet1.xml', contenido: hojaXml(hoja) },
  ]);
}
