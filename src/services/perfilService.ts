import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { DescuentosAplicables, Modalidad } from '@/utils/descuentos';
import { db } from './firebase';

// Perfil financiero (HU01, HU02). Se guarda en usuarios/{uid}
export type PerfilFinanciero = {
  salarioBruto: number;
  modalidad: Modalidad;
  descuentos: DescuentosAplicables;
};

export const traducirErrorFirestore = (errorCode: string): string => {
  switch (errorCode) {
    case 'permission-denied':
      return 'No tienes permiso para acceder a tus datos. Revisa las reglas de Firestore.';
    case 'unavailable':
      return 'No se pudo conectar con el servidor. Revisa tu conexión a internet.';
    case 'not-found':
      return 'La base de datos no existe. Créala en la consola de Firebase.';
    default:
      return 'Ocurrió un error inesperado al acceder a tus datos.';
  }
};

export const obtenerPerfil = async (uid: string) => {
  try {
    const datos = (await getDoc(doc(db, 'usuarios', uid))).data();
    // El documento puede existir sin perfil (por ejemplo, solo con el nombre)
    const perfil: PerfilFinanciero | null =
      datos && typeof datos.salarioBruto === 'number'
        ? { salarioBruto: datos.salarioBruto, modalidad: datos.modalidad, descuentos: datos.descuentos }
        : null;
    return { perfil, error: null };
  } catch (error: any) {
    console.warn('obtenerPerfil:', error?.code, error?.message);
    return { perfil: null, error: traducirErrorFirestore(error?.code || '') };
  }
};

// Correo para reportes (HU11). Sin el campo se usa el correo de la cuenta;
// una cadena vacía significa que el usuario lo eliminó (CA04).
export const obtenerCorreoReportes = async (uid: string) => {
  try {
    const datos = (await getDoc(doc(db, 'usuarios', uid))).data();
    const correo: string | null = typeof datos?.correoReportes === 'string' ? datos.correoReportes : null;
    return { correo, error: null };
  } catch (error: any) {
    console.warn('obtenerCorreoReportes:', error?.code, error?.message);
    return { correo: null, error: traducirErrorFirestore(error?.code || '') };
  }
};

export const guardarCorreoReportes = async (uid: string, correo: string) => {
  try {
    await setDoc(doc(db, 'usuarios', uid), { correoReportes: correo, actualizado: serverTimestamp() }, { merge: true });
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('guardarCorreoReportes:', error?.code, error?.message);
    return { exito: false, error: `No se pudo guardar el correo. ${traducirErrorFirestore(error?.code || '')}` };
  }
};

export const guardarPerfil = async (
  uid: string,
  perfil: PerfilFinanciero,
  cuenta: { nombre: string; correo: string },
) => {
  try {
    await setDoc(doc(db, 'usuarios', uid), { ...perfil, ...cuenta, actualizado: serverTimestamp() }, { merge: true });
    return { exito: true, error: null };
  } catch (error: any) {
    console.warn('guardarPerfil:', error?.code, error?.message);
    return { exito: false, error: `No se pudo guardar tu perfil. ${traducirErrorFirestore(error?.code || '')}` };
  }
};
