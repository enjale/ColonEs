import { useColorScheme } from 'react-native';

// Paleta base: #3368A0 (primario) · #66A3BF (celeste) · #C8DFDB (menta) · #F2EFE7 (crema)
const claro = {
  fondo: '#F2EFE7',
  superficie: '#FFFFFF',
  superficieAlt: '#F8FAFC',
  texto: '#0F172A',
  textoSuave: '#64748B',
  borde: '#E2E8F0',
  primario: '#3368A0',
  primarioSuave: '#DCE7F2',
  celeste: '#66A3BF',
  menta: '#C8DFDB',
  exito: '#059669',
  exitoSuave: '#D1FAE5',
  pendiente: '#B45309',
  pendienteSuave: '#FEF3C7',
  peligro: '#DC2626',
  peligroSuave: '#FEE2E2',
  sobrePrimario: '#FFFFFF',
};

const oscuro: typeof claro = {
  fondo: '#0B1220',
  superficie: '#162033',
  superficieAlt: '#1E293B',
  texto: '#F1F5F9',
  textoSuave: '#94A3B8',
  borde: '#2A3A52',
  primario: '#6B93C0',
  primarioSuave: '#21436A',
  celeste: '#66A3BF',
  menta: '#2F4A47',
  exito: '#34D399',
  exitoSuave: '#064E3B',
  pendiente: '#FBBF24',
  pendienteSuave: '#451A03',
  peligro: '#F87171',
  peligroSuave: '#450A0A',
  sobrePrimario: '#FFFFFF',
};

export type Colores = typeof claro;

export function useColores(): Colores {
  return useColorScheme() === 'dark' ? oscuro : claro;
}

// Degradado del encabezado y del botón "+" (primario → celeste)
export const degradado = ['#3368A0', '#3D71A8', '#66A3BF'] as const;

export const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radio = { sm: 8, md: 12, lg: 16, xl: 24 };
