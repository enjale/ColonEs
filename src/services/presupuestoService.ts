import { collection, onSnapshot } from 'firebase/firestore';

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
