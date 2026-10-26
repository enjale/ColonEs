import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';

import { Modalidad } from '@/utils/descuentos';
import { db } from './firebase';

export type ConfiguracionAhorro = {
  activo: boolean;
  monto: number;
  frecuencia: Modalidad;
  actualizado?: any;
};

export type MovimientoAhorro = {
  id: string;
  nombre: string;
  monto: number;
  fecha: string;
  estado?: 'aplicado' | 'programado';
  creado?: any;
};

export const obtenerConfiguracionAhorro = async (uid: string) => {
  try {
    const snap = await getDoc(doc(db, 'usuarios', uid, 'configuracion', 'ahorro'));
    if (snap.exists()) {
      return { config: snap.data() as ConfiguracionAhorro, error: null };
    }
    return { config: null, error: null };
  } catch (error: any) {
    console.warn('obtenerConfiguracionAhorro:', error);
    return { config: null, error: 'No se pudo obtener la configuración de ahorro.' };
  }
};

export const suscribirseAConfiguracionAhorro = (
  uid: string,
  alCambiar: (config: ConfiguracionAhorro | null) => void,
) => {
  const ref = doc(db, 'usuarios', uid, 'configuracion', 'ahorro');
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      alCambiar(snap.data() as ConfiguracionAhorro);
    } else {
      alCambiar(null);
    }
  });
};

export const guardarConfiguracionAhorro = async (
  uid: string,
  config: ConfiguracionAhorro,
) => {
  try {
    const ref = doc(db, 'usuarios', uid, 'configuracion', 'ahorro');
    await setDoc(
      ref,
      {
        ...config,
        actualizado: serverTimestamp(),
      },
      { merge: true },
    );
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('guardarConfiguracionAhorro:', error);
    return { exito: false, error: 'No se pudo guardar la configuración de ahorro.' };
  }
};

export const suscribirseAMovimientosAhorro = (
  uid: string,
  alCambiar: (movimientos: MovimientoAhorro[]) => void,
  alError?: (error: Error) => void,
) => {
  const ref = collection(db, 'usuarios', uid, 'ahorros');
  return onSnapshot(ref, (snap) => {
    const lista: MovimientoAhorro[] = snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        nombre: data.nombre ?? 'Aporte de ahorro',
        monto: typeof data.monto === 'number' ? data.monto : 0,
        fecha: data.fecha ?? '',
        estado: data.estado ?? 'aplicado',
        creado: data.creado,
      };
    });

    lista.sort((a, b) => {
      const timeA = a.creado?.toMillis?.() ?? 0;
      const timeB = b.creado?.toMillis?.() ?? 0;
      return timeB - timeA;
    });

    alCambiar(lista);
  }, (err) => {
    console.warn('suscribirseAMovimientosAhorro:', err);
    alError?.(err);
  });
};

export const agregarMovimientoAhorro = async (
  uid: string,
  datos: Omit<MovimientoAhorro, 'id' | 'creado'>,
) => {
  try {
    const ref = collection(db, 'usuarios', uid, 'ahorros');
    const docRef = await addDoc(ref, {
      ...datos,
      creado: serverTimestamp(),
    });
    return { id: docRef.id, error: null };
  } catch (error: any) {
    console.warn('agregarMovimientoAhorro:', error);
    return { id: null, error: 'No se pudo registrar el movimiento de ahorro.' };
  }
};

export const eliminarMovimientoAhorro = async (uid: string, id: string) => {
  try {
    await deleteDoc(doc(db, 'usuarios', uid, 'ahorros', id));
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('eliminarMovimientoAhorro:', error);
    return { exito: false, error: 'No se pudo eliminar el movimiento de ahorro.' };
  }
};

