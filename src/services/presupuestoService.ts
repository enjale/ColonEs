import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';

import { Categoria } from '@/data/maqueta';
import { db } from './firebase';

// Presupuesto mensual por categoría (HU06). Un documento por categoría en
// usuarios/{uid}/presupuestos/{categoria} con el campo `limite` (USD).
export type LimitesPresupuesto = Partial<Record<Categoria, number>>;

export const suscribirseAPresupuestos = (
  uid: string,
  alCambiar: (limites: LimitesPresupuesto) => void,
  alError?: (error: Error) => void,
) => {
  const ref = collection(db, 'usuarios', uid, 'presupuestos');

  return onSnapshot(
    ref,
    (snapshot) => {
      const limites: LimitesPresupuesto = {};
      snapshot.docs.forEach((docSnap) => {
        const limite = docSnap.data().limite;
        if (typeof limite === 'number' && limite > 0) {
          limites[docSnap.id as Categoria] = limite;
        }
      });
      alCambiar(limites);
    },
    (err) => {
      console.warn('suscribirseAPresupuestos:', err);
      alError?.(err);
    },
  );
};

// Asigna o cambia el límite mensual de una categoría (HU06 CA01, CA03)
export const guardarPresupuesto = async (uid: string, categoria: Categoria, limite: number) => {
  try {
    await setDoc(doc(db, 'usuarios', uid, 'presupuestos', categoria), { limite, actualizado: serverTimestamp() });
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('guardarPresupuesto:', error);
    return { exito: false, error: 'No se pudo guardar el presupuesto. Revisa tu conexión.' };
  }
};

// Quita el límite: la categoría deja de generar alertas (HU06 CA04)
export const eliminarPresupuesto = async (uid: string, categoria: Categoria) => {
  try {
    await deleteDoc(doc(db, 'usuarios', uid, 'presupuestos', categoria));
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('eliminarPresupuesto:', error);
    return { exito: false, error: 'No se pudo quitar el presupuesto. Revisa tu conexión.' };
  }
};
