import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from './firebase';

export type IngresoExtra = {
  id: string;
  nombre: string;
  monto: number;
  fecha: string;
  creado?: any;
};

export const suscribirseAIngresos = (
  uid: string,
  alCambiar: (ingresos: IngresoExtra[]) => void,
  alError?: (error: Error) => void,
) => {
  const ref = collection(db, 'usuarios', uid, 'ingresos');

  return onSnapshot(
    ref,
    (snapshot) => {
      const lista: IngresoExtra[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          nombre: data.nombre ?? '',
          monto: typeof data.monto === 'number' ? data.monto : 0,
          fecha: data.fecha ?? '',
          creado: data.creado,
        };
      });

      // Ordenar por fecha de creación descendente (los más recientes primero)
      lista.sort((a, b) => {
        const timeA = a.creado?.toMillis?.() ?? 0;
        const timeB = b.creado?.toMillis?.() ?? 0;
        return timeB - timeA;
      });

      alCambiar(lista);
    },
    (err) => {
      console.warn('suscribirseAIngresos:', err);
      alError?.(err);
    },
  );
};

export const agregarIngreso = async (
  uid: string,
  datos: { nombre: string; monto: number; fecha: string },
) => {
  try {
    const ref = collection(db, 'usuarios', uid, 'ingresos');
    const docRef = await addDoc(ref, {
      ...datos,
      creado: serverTimestamp(),
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    console.warn('agregarIngreso:', error);
    return { id: null, error: 'No se pudo guardar el ingreso. Revisa tu conexión.' };
  }
};

export const eliminarIngreso = async (uid: string, ingresoId: string) => {
  try {
    await deleteDoc(doc(db, 'usuarios', uid, 'ingresos', ingresoId));
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('eliminarIngreso:', error);
    return { exito: false, error: 'No se pudo eliminar el ingreso.' };
  }
};

