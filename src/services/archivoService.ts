import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { crearXlsx, Hoja } from '@/utils/xlsx';

// Archivos generados en el dispositivo (HU10 PDF, HU12 Excel). En iOS y Android se escriben en la
// caché de la app y se entregan con el menú nativo, donde el usuario elige guardarlo en
// Archivos/Descargas, abrirlo en otra app o enviarlo por correo. En web se descargan directo.

// "Reporte Octubre 2026.pdf" → "Reporte-Octubre-2026.pdf"
const nombreSeguro = (nombre: string) =>
  nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w.-]+/g, '-');

// Solo en desarrollo: agrega la causa técnica al mensaje para poder diagnosticar el fallo
const detalleDesarrollo = (error: any) => (__DEV__ ? ` (${Platform.OS}: ${error?.message ?? String(error)})` : '');

function archivoNuevo(nombre: string): File {
  const archivo = new File(Paths.cache, nombreSeguro(nombre));
  if (archivo.exists) archivo.delete();
  return archivo;
}

async function entregar(archivo: File, mimeType: string, UTI: string, dialogTitle: string) {
  if (!(await Sharing.isAvailableAsync())) {
    return 'Este dispositivo no permite guardar ni compartir archivos.';
  }
  await Sharing.shareAsync(archivo.uri, { mimeType, UTI, dialogTitle });
  return null;
}

// ── Web: el navegador no tiene sistema de archivos de la app ni menú de compartir ──

// Descarga el archivo con un enlace temporal, como cualquier descarga del navegador
function descargarEnWeb(datos: Uint8Array, nombre: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([datos as BlobPart], { type: tipo }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreSeguro(nombre);
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Abre el diálogo de impresión con el reporte; ahí el usuario elige "Guardar como PDF".
// Se usa un iframe oculto para que el navegador no lo bloquee como ventana emergente.
function imprimirEnWeb(html: string) {
  const marco = document.createElement('iframe');
  marco.style.position = 'fixed';
  marco.style.width = '0';
  marco.style.height = '0';
  marco.style.border = '0';
  document.body.appendChild(marco);
  const ventana = marco.contentWindow;
  if (!ventana) throw new Error('No se pudo preparar la impresión');
  ventana.document.open();
  ventana.document.write(html);
  ventana.document.close();
  ventana.focus();
  ventana.print();
  // print() espera a que se cierre el diálogo en la mayoría de navegadores
  setTimeout(() => marco.remove(), 1000);
}

const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export const guardarExcel = async (hoja: Hoja, nombreArchivo: string) => {
  try {
    if (Platform.OS === 'web') {
      descargarEnWeb(crearXlsx(hoja), nombreArchivo, TIPO_XLSX);
      return { error: null };
    }
    const archivo = archivoNuevo(nombreArchivo);
    archivo.create();
    await archivo.write(crearXlsx(hoja));
    const error = await entregar(archivo, TIPO_XLSX, 'org.openxmlformats.spreadsheetml.sheet', 'Guardar Excel');
    return { error };
  } catch (error: any) {
    console.warn('guardarExcel:', error);
    return { error: `No se pudo generar el archivo de Excel.${detalleDesarrollo(error)}` };
  }
};

export const guardarPdf = async (html: string, nombreArchivo: string) => {
  try {
    if (Platform.OS === 'web') {
      imprimirEnWeb(html);
      return { error: null };
    }
    const { uri } = await Print.printToFileAsync({ html });
    // expo-print le pone un nombre aleatorio; se renombra para que el usuario lo reconozca
    const pdf = new File(uri);
    await pdf.move(archivoNuevo(nombreArchivo));
    const error = await entregar(pdf, 'application/pdf', 'com.adobe.pdf', 'Guardar PDF');
    return { error };
  } catch (error: any) {
    console.warn('guardarPdf:', error);
    return { error: `No se pudo generar el PDF del reporte.${detalleDesarrollo(error)}` };
  }
};
