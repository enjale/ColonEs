import { useColorScheme } from 'react-native';

import { useApariencia } from './apariencia';

// ════════════════════════════════════════════════════════════════════════
//  PALETA DE COLÓN-ES — edita solo estos colores base.
//  Los tonos suaves, bordes y textos secundarios se calculan solos.
// ════════════════════════════════════════════════════════════════════════

const baseClaro = {
  fondo: '#F7F7F8', // fondo de las pantallas
  superficie: '#FFFFFF', // tarjetas, campos y pie con botón
  texto: '#0F172A',
  primario: '#3368A0', // botones, enlaces, selección
  celeste: '#66A3BF', // segundo color de marca (degradado, ingresos)
  exito: '#059669', // guardar/agregar, pagado
  pendiente: '#B45309', // pendiente
  peligro: '#DC2626', // errores y alertas
};

const baseOscuro: typeof baseClaro = {
  fondo: '#0B1220',
  superficie: '#162033',
  texto: '#F1F5F9',
  primario: '#6B93C0',
  celeste: '#66A3BF',
  exito: '#34D399',
  pendiente: '#FBBF24',
  peligro: '#F87171',
};

// Color de cada categoría de gasto; su fondo se calcula solo
const categoria = {
  alimentacion: '#C2410C',
  transporte: '#0369A1',
  servicios: '#6D28D9',
  salud: '#0F766E',
  entretenimiento: '#BE185D',
  educacion: '#4338CA',
  otros: '#475569',
};

// ════════════════════════════════════════════════════════════════════════
//  A partir de aquí no hace falta editar nada.
// ════════════════════════════════════════════════════════════════════════

// '#3368A0' + 0.15 → '#3368A026' (mismo color con transparencia). Acepta también '#F27'
function conAlfa(hex: string, alfa: number): string {
  const largo = hex.length === 4 ? '#' + [...hex.slice(1)].map((d) => d + d).join('') : hex;
  return largo + Math.round(alfa * 255).toString(16).padStart(2, '0');
}

function derivar(b: typeof baseClaro) {
  return {
    ...b,
    superficieAlt: conAlfa(b.texto, 0.05),
    borde: conAlfa(b.texto, 0.12),
    textoSuave: conAlfa(b.texto, 0.6),
    primarioSuave: conAlfa(b.primario, 0.16),
    sobrePrimario: '#FFFFFF',
    menta: conAlfa(b.celeste, 0.25),
    exitoSuave: conAlfa(b.exito, 0.15),
    pendienteSuave: conAlfa(b.pendiente, 0.15),
    peligroMedio: conAlfa(b.peligro, 0.6),
    peligroSuave: conAlfa(b.peligro, 0.12),
  };
}

const claro = derivar(baseClaro);
const oscuro = derivar(baseOscuro);

export type Colores = typeof claro;

// true si se debe usar el tema oscuro: elegido en Configuración, o en Automático si el sistema lo está
export function useEsOscuro(): boolean {
  const sistema = useColorScheme();
  const apariencia = useApariencia();
  return apariencia === 'oscuro' || (apariencia === 'automatico' && sistema === 'dark');
}

export function useColores(): Colores {
  return useEsOscuro() ? oscuro : claro;
}

// Encabezado de inicio, tarjetas de saldo y botón "+"
export const degradado = [baseClaro.primario, baseClaro.celeste] as const;

// Texto y velos blancos sobre el degradado
const blanco = '#FFFFFF';
export const sobreDegradado = {
  texto: blanco,
  textoSuave: conAlfa(blanco, 0.85),
  veloSuave: conAlfa(blanco, 0.15),
  velo: conAlfa(blanco, 0.2),
  veloFuerte: conAlfa(blanco, 0.25),
};

export const sombraBotonMas = `0 4px 10px ${conAlfa(baseClaro.primario, 0.35)}`;

export const coloresCategoria = Object.fromEntries(
  Object.entries(categoria).map(([clave, texto]) => [clave, { texto, fondo: conAlfa(texto, 0.14) }]),
) as Record<keyof typeof categoria, { texto: string; fondo: string }>;

export const espacio = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radio = { sm: 8, md: 12, lg: 16, xl: 24 };
