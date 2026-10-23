import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth } from './firebase';

export const traducirErrorAuth = (errorCode: string): string => {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'Este correo electrónico ya está registrado.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/user-not-found':
      return 'No existe ninguna cuenta registrada con este correo.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos.';
    case 'auth/network-request-failed':
      return 'Error de conexión. Revisa tu conexión a internet.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Intenta más tarde.';
    case 'auth/operation-not-allowed':
      return 'El inicio de sesión con correo no está activado en Firebase.';
    default:
      console.warn('Error de autenticación sin traducir:', errorCode);
      return 'Ocurrió un error inesperado al procesar tu solicitud.';
  }
};

export const registrarUsuario = async (nombre: string, correo: string, clave: string) => {
  try {
    const credencial = await createUserWithEmailAndPassword(auth, correo.trim(), clave);

    if (nombre.trim() && credencial.user) {
      await updateProfile(credencial.user, {
        displayName: nombre.trim(),
      });
    }

    return { usuario: credencial.user, error: null };
  } catch (error: any) {
    return { usuario: null, error: traducirErrorAuth(error?.code || '') };
  }
};

export const iniciarSesion = async (correo: string, clave: string) => {
  try {
    const credencial = await signInWithEmailAndPassword(auth, correo.trim(), clave);
    return { usuario: credencial.user, error: null };
  } catch (error: any) {
    return { usuario: null, error: traducirErrorAuth(error?.code || '') };
  }
};

export const cerrarSesion = async () => {
  try {
    await signOut(auth);
    return { exito: true, error: null };
  } catch (error: any) {
    return { exito: false, error: error?.message || 'Error al cerrar sesión' };
  }
};

export const recuperarContrasena = async (correo: string) => {
  try {
    await sendPasswordResetEmail(auth, correo.trim());
    return { exito: true, error: null };
  } catch (error: any) {
    return { exito: false, error: traducirErrorAuth(error?.code || '') };
  }
};

export const suscribirseAUsuario = (callback: (usuario: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};
