// Validaciones de formularios, puras y sin dependencias de la UI

export function correoValido(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
}

// Convierte un monto escrito ("1200", "1,200.50") a número; null si no es un número > 0 con hasta 2 decimales
export function parsearMonto(texto: string): number | null {
  const limpio = texto.trim().replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;
  const monto = Number(limpio);
  return monto > 0 ? monto : null;
}

export const CLAVE_MINIMA = 8;

type DatosRegistro = { nombre: string; correo: string; clave: string; confirmacion: string };

// Devuelve el primer error encontrado, o null si los datos son válidos
export function validarRegistro({ nombre, correo, clave, confirmacion }: DatosRegistro): string | null {
  if (!nombre.trim() || !correo.trim() || !clave || !confirmacion) return 'Completa todos los campos.';
  if (!correoValido(correo)) return 'El formato del correo electrónico no es válido.';
  if (clave.length < CLAVE_MINIMA) return `La contraseña debe tener al menos ${CLAVE_MINIMA} caracteres.`;
  if (clave !== confirmacion) return 'Las contraseñas no coinciden.';
  return null;
}

export function validarInicioSesion(correo: string, clave: string): string | null {
  if (!correo.trim() || !clave) return 'Ingresa tu correo y tu contraseña.';
  if (!correoValido(correo)) return 'El formato del correo electrónico no es válido.';
  return null;
}
