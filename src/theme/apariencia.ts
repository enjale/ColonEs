import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

// Tema elegido en Configuración: Claro, Oscuro o Automático (sigue al sistema).
// La preferencia vive en este módulo y useColores la lee con useApariencia, así funciona
// también en web. En iOS y Android además se fuerza con Appearance.setColorScheme para que
// los componentes nativos (barra de estado, alertas) usen el mismo tema.
// Se guarda en el dispositivo.
export type Apariencia = 'claro' | 'oscuro' | 'automatico';

export const APARIENCIAS: Apariencia[] = ['claro', 'oscuro', 'automatico'];

const CLAVE = 'colones:apariencia';
const ESQUEMA = { claro: 'light', oscuro: 'dark', automatico: 'auto' } as const;

let actual: Apariencia = 'automatico';
const oyentes = new Set<() => void>();

function aplicar(apariencia: Apariencia) {
  actual = apariencia;
  // react-native-web no implementa setColorScheme
  if (typeof Appearance.setColorScheme === 'function') Appearance.setColorScheme(ESQUEMA[apariencia]);
  oyentes.forEach((avisar) => avisar());
}

function suscribirse(avisar: () => void) {
  oyentes.add(avisar);
  return () => {
    oyentes.delete(avisar);
  };
}

const leer = () => actual;

// Preferencia actual; el componente se vuelve a dibujar cuando cambia
export function useApariencia(): Apariencia {
  return useSyncExternalStore(suscribirse, leer, leer);
}

export async function cargarApariencia(): Promise<void> {
  try {
    const guardada = await AsyncStorage.getItem(CLAVE);
    if (APARIENCIAS.includes(guardada as Apariencia)) aplicar(guardada as Apariencia);
  } catch (error) {
    console.warn('cargarApariencia:', error);
  }
}

// Aplica el tema al momento; si no se puede guardar, igual queda aplicado mientras la app esté abierta
export async function cambiarApariencia(apariencia: Apariencia): Promise<string | null> {
  aplicar(apariencia);
  try {
    await AsyncStorage.setItem(CLAVE, apariencia);
    return null;
  } catch (error) {
    console.warn('cambiarApariencia:', error);
    return 'El tema se aplicó, pero no se pudo guardar para la próxima vez.';
  }
}
