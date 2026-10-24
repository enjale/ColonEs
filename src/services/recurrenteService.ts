import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import { Categoria } from '@/data/maqueta';
import { db } from './firebase';

export type GastoRecurrente = {
  id: string;
  nombre: string;
  categoria: Categoria;
  monto: number;
  detalle: string;
  activo: boolean;
  frecuencia?: string;
  dia?: number;
  creado?: any;
};

export const suscribirseARecurrentes = (
  uid: string,
  alCambiar: (recurrentes: GastoRecurrente[]) => void,
  alError?: (error: Error) => void,
) => {
  const ref = collection(db, 'usuarios', uid, 'recurrentes');

  return onSnapshot(
    ref,
    (snapshot) => {
      const lista: GastoRecurrente[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          nombre: data.nombre ?? '',
          categoria: (data.categoria ?? 'servicios') as Categoria,
          monto: typeof data.monto === 'number' ? data.monto : 0,
          detalle: data.detalle ?? 'Gasto recurrente',
          activo: data.activo !== false,
          frecuencia: data.frecuencia ?? 'Mensual',
          dia: data.dia,
          creado: data.creado,
        };
      });

      // Ordenar por fecha de creación descendente
      lista.sort((a, b) => {
        const timeA = a.creado?.toMillis?.() ?? 0;
        const timeB = b.creado?.toMillis?.() ?? 0;
        return timeB - timeA;
      });

      alCambiar(lista);
    },
    (err) => {
      console.warn('suscribirseARecurrentes:', err);
      alError?.(err);
    },
  );
};

export const agregarRecurrente = async (
  uid: string,
  datos: Omit<GastoRecurrente, 'id' | 'creado'>,
) => {
  try {
    const ref = collection(db, 'usuarios', uid, 'recurrentes');
    const docRef = await addDoc(ref, {
      ...datos,
      creado: serverTimestamp(),
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    console.warn('agregarRecurrente:', error);
    return { id: null, error: 'No se pudo guardar el gasto recurrente.' };
  }
};

export const alternarActivoRecurrente = async (
  uid: string,
  id: string,
  nuevoEstado: boolean,
) => {
  try {
    await updateDoc(doc(db, 'usuarios', uid, 'recurrentes', id), {
      activo: nuevoEstado,
    });
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('alternarActivoRecurrente:', error);
    return { exito: false, error: 'No se pudo actualizar el gasto recurrente.' };
  }
};

export const eliminarRecurrente = async (uid: string, id: string) => {
  try {
    await deleteDoc(doc(db, 'usuarios', uid, 'recurrentes', id));
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('eliminarRecurrente:', error);
    return { exito: false, error: 'No se pudo eliminar el gasto recurrente.' };
  }
};

