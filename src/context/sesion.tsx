import { User } from 'firebase/auth';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import * as authService from '@/services/authService';
import * as perfilService from '@/services/perfilService';
import { PerfilFinanciero } from '@/services/perfilService';

export type Usuario = { uid: string; nombre: string; correo: string };

function aUsuario(usuario: User, nombre?: string): Usuario {
  const correo = usuario.email ?? '';
  return { uid: usuario.uid, nombre: nombre ?? usuario.displayName ?? correo.split('@')[0], correo };
}

// Resultado de entrar: con `tienePerfil` la pantalla decide si va al inicio o a configurar el salario
type ResultadoEntrada = { error: string | null; tienePerfil: boolean };

// Las demás funciones devuelven el mensaje de error, o null si salió bien
type ValorSesion = {
  usuario: Usuario | null;
  // Perfil financiero guardado; null si aún no lo configura
  perfil: PerfilFinanciero | null;
  // true mientras Firebase revisa si hay una sesión guardada en el dispositivo
  cargando: boolean;
  iniciarSesion: (correo: string, clave: string) => Promise<ResultadoEntrada>;
  registrarse: (nombre: string, correo: string, clave: string) => Promise<string | null>;
  guardarPerfil: (perfil: PerfilFinanciero) => Promise<string | null>;
  cerrarSesion: () => Promise<string | null>;
};

const SesionContexto = createContext<ValorSesion | null>(null);

// La sesión la maneja Firebase Auth y se conserva al cerrar la app
export function SesionProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [perfil, setPerfil] = useState<PerfilFinanciero | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(
    () =>
      authService.suscribirseAUsuario(async (u) => {
        // Al registrarse, este aviso llega antes de guardar el nombre: no pisar el que ya tenemos
        setUsuario((actual) => (u ? aUsuario(u, actual?.uid === u.uid ? actual.nombre : undefined) : null));
        setPerfil(u ? (await perfilService.obtenerPerfil(u.uid)).perfil : null);
        setCargando(false);
      }),
    [],
  );

  const iniciarSesion = async (correo: string, clave: string) => {
    const { usuario: u, error } = await authService.iniciarSesion(correo, clave);
    if (!u) return { error, tienePerfil: false };
    setUsuario(aUsuario(u));
    const cargado = await perfilService.obtenerPerfil(u.uid);
    if (cargado.error) {
      // Sin perfil no sabemos a dónde ir: no dejar la sesión a medias
      await authService.cerrarSesion();
      return { error: cargado.error, tienePerfil: false };
    }
    setPerfil(cargado.perfil);
    return { error: null, tienePerfil: cargado.perfil !== null };
  };

  const registrarse = async (nombre: string, correo: string, clave: string) => {
    const { usuario: u, error } = await authService.registrarUsuario(nombre, correo, clave);
    if (u) {
      setUsuario(aUsuario(u, nombre.trim()));
      setPerfil(null);
    }
    return error;
  };

  const guardarPerfil = async (nuevo: PerfilFinanciero) => {
    if (!usuario) return 'Tu sesión expiró. Vuelve a iniciar sesión.';
    const { error } = await perfilService.guardarPerfil(usuario.uid, nuevo, {
      nombre: usuario.nombre,
      correo: usuario.correo,
    });
    if (!error) setPerfil(nuevo);
    return error;
  };

  const cerrarSesion = async () => {
    const { error } = await authService.cerrarSesion();
    return error;
  };

  return (
    <SesionContexto.Provider
      value={{ usuario, perfil, cargando, iniciarSesion, registrarse, guardarPerfil, cerrarSesion }}
    >
      {children}
    </SesionContexto.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContexto);
  if (!valor) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return valor;
}
