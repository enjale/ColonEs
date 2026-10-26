import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { crearXlsx, Hoja } from '@/utils/xlsx';

// Archivos generados en el dispositivo (HU10 PDF, HU12 Excel). Se escriben en la caché de la app
// y se entregan con el menú nativo, donde el usuario elige guardarlo en Archivos/Descargas,
// abrirlo en otra app o enviarlo por correo.

// "Reporte Octubre 2026.pdf" → "Reporte-Octubre-2026.pdf"
const nombreSeguro = (nombre: string) =>
  nombre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w.-]+/g, '-');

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

export const guardarExcel = async (hoja: Hoja, nombreArchivo: string) => {
  try {
    const archivo = archivoNuevo(nombreArchivo);
    archivo.create();
    await archivo.write(crearXlsx(hoja));
    const error = await entregar(
      archivo,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'org.openxmlformats.spreadsheetml.sheet',
      'Guardar Excel',
    );
    return { error };
  } catch (error: any) {
    console.warn('guardarExcel:', error);
    return { error: 'No se pudo generar el archivo de Excel.' };
  }
};

export const guardarPdf = async (html: string, nombreArchivo: string) => {
  try {
    const { uri } = await Print.printToFileAsync({ html });
    // expo-print le pone un nombre aleatorio; se renombra para que el usuario lo reconozca
    const pdf = new File(uri);
    await pdf.move(archivoNuevo(nombreArchivo));
    const error = await entregar(pdf, 'application/pdf', 'com.adobe.pdf', 'Guardar PDF');
    return { error };
  } catch (error: any) {
    console.warn('guardarPdf:', error);
    return { error: 'No se pudo generar el PDF del reporte.' };
  }
};
