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

export type EstadoGasto = 'pagado' | 'pendiente';

export type Gasto = {
  id: string;
  nombre: string;
  categoria: Categoria;
  monto: number;
  fecha: string;
  estado: EstadoGasto;
  recurrente?: string;
  creado?: any;
};

export const suscribirseAGastos = (
  uid: string,
  alCambiar: (gastos: Gasto[]) => void,
  alError?: (error: Error) => void,
) => {
  const ref = collection(db, 'usuarios', uid, 'gastos');

  return onSnapshot(
    ref,
    (snapshot) => {
      const lista: Gasto[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          nombre: data.nombre ?? '',
          categoria: (data.categoria ?? 'otros') as Categoria,
          monto: typeof data.monto === 'number' ? data.monto : 0,
          fecha: data.fecha ?? '',
          estado: (data.estado ?? 'pendiente') as EstadoGasto,
          recurrente: data.recurrente,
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
      console.warn('suscribirseAGastos:', err);
      alError?.(err);
    },
  );
};

export const agregarGasto = async (
  uid: string,
  datos: Omit<Gasto, 'id' | 'creado'>,
) => {
  try {
    const ref = collection(db, 'usuarios', uid, 'gastos');
    // Firestore rechaza campos undefined: un gasto no recurrente se guarda sin `recurrente`
    const { recurrente, ...resto } = datos;
    const docRef = await addDoc(ref, {
      ...resto,
      ...(recurrente ? { recurrente } : {}),
      creado: serverTimestamp(),
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    console.warn('agregarGasto:', error);
    return { id: null, error: 'No se pudo guardar el gasto. Revisa tu conexión.' };
  }
};

export const eliminarGasto = async (uid: string, gastoId: string) => {
  try {
    await deleteDoc(doc(db, 'usuarios', uid, 'gastos', gastoId));
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('eliminarGasto:', error);
    return { exito: false, error: 'No se pudo eliminar el gasto.' };
  }
};

// Marca un pendiente como pagado con el monto real del pago (ej. recibo de luz) (HU04 CA04)
export const pagarGasto = async (uid: string, gastoId: string, monto: number) => {
  try {
    await updateDoc(doc(db, 'usuarios', uid, 'gastos', gastoId), {
      estado: 'pagado',
      monto,
    });
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('pagarGasto:', error);
    return { exito: false, error: 'No se pudo marcar el gasto como pagado. Revisa tu conexión.' };
  }
};

export const cambiarEstadoGasto = async (
  uid: string,
  gastoId: string,
  nuevoEstado: EstadoGasto,
) => {
  try {
    await updateDoc(doc(db, 'usuarios', uid, 'gastos', gastoId), {
      estado: nuevoEstado,
    });
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('cambiarEstadoGasto:', error);
    return { exito: false, error: 'No se pudo actualizar el estado del gasto.' };
  }
};

