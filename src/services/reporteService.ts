import { collection, doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';

import { claveReporte, ReporteMensual } from '@/utils/reporte';
import { db } from './firebase';

// Reportes de cierre (HU10). Uno por mes en usuarios/{uid}/reportes/{AAAA-MM};
// generarlo otra vez el mismo mes lo reemplaza con los datos al momento.
export type ReporteGuardado = ReporteMensual & { clave: string; generado?: any; automatico: boolean };

const aReporte = (clave: string, data: any): ReporteGuardado => ({
  ...(data as ReporteMensual),
  clave,
  generado: data.generado,
  automatico: data.automatico === true,
});

export const guardarReporte = async (uid: string, reporte: ReporteMensual, automatico = false) => {
  try {
    const clave = claveReporte(reporte.mes, reporte.anio);
    await setDoc(doc(db, 'usuarios', uid, 'reportes', clave), {
      ...reporte,
      automatico,
      generado: serverTimestamp(),
    });
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('guardarReporte:', error);
    return { exito: false, error: 'No se pudo guardar el reporte. Revisa tu conexión.' };
  }
};

export const existeReporte = async (uid: string, clave: string) => {
  try {
    const snap = await getDoc(doc(db, 'usuarios', uid, 'reportes', clave));
    return { existe: snap.exists(), error: null };
  } catch (error: any) {
    console.warn('existeReporte:', error);
    return { existe: false, error: 'No se pudo consultar el reporte.' };
  }
};

export const suscribirseAReportes = (
  uid: string,
  alCambiar: (reportes: Record<string, ReporteGuardado>) => void,
  alError?: (error: Error) => void,
) => {
  const ref = collection(db, 'usuarios', uid, 'reportes');

  return onSnapshot(
    ref,
    (snapshot) => {
      const reportes: Record<string, ReporteGuardado> = {};
      snapshot.docs.forEach((docSnap) => {
        reportes[docSnap.id] = aReporte(docSnap.id, docSnap.data());
      });
      alCambiar(reportes);
    },
    (err) => {
      console.warn('suscribirseAReportes:', err);
      alError?.(err);
    },
  );
};
