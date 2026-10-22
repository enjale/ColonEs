import { createContext, ReactNode, useContext, useState } from 'react';

// Usuarios de prueba mientras no hay backend. No usar contraseñas reales.
const USUARIOS_PRUEBA: Record<string, { clave: string; nombre: string }> = {
  naty: { clave: 'naty', nombre: 'Naty' },
  zuni: { clave: 'zuni', nombre: 'Zuni' },
};

export type Usuario = { usuario: string; nombre: string };

// Devuelve el usuario si las credenciales son válidas; el usuario no distingue mayúsculas
export function validarCredenciales(usuario: string, clave: string): Usuario | null {
  const clavePrueba = usuario.trim().toLowerCase();
  const cuenta = USUARIOS_PRUEBA[clavePrueba];
  if (!cuenta || cuenta.clave !== clave) return null;
  return { usuario: clavePrueba, nombre: cuenta.nombre };
}

type ValorSesion = {
  usuario: Usuario | null;
  iniciarSesion: (usuario: string, clave: string) => boolean;
  cerrarSesion: () => void;
};

const SesionContexto = createContext<ValorSesion | null>(null);

// La sesión vive en memoria: se pierde al cerrar la app
export function SesionProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const iniciarSesion = (nombreUsuario: string, clave: string) => {
    const valido = validarCredenciales(nombreUsuario, clave);
    setUsuario(valido);
    return valido !== null;
  };

  const cerrarSesion = () => setUsuario(null);

  return (
    <SesionContexto.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>{children}</SesionContexto.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContexto);
  if (!valor) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return valor;
}
