// Saludo según la hora del día (0–23): 5–11 días, 12–18 tardes, resto noches
export function saludoSegunHora(hora: number): string {
  if (hora >= 5 && hora < 12) return 'Buenos días';
  if (hora >= 12 && hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

// Montos en USD con 2 decimales y separador de miles: 1200 → "$1,200.00"
export function formatoMonto(monto: number): string {
  const [entero, decimales] = Math.abs(monto).toFixed(2).split('.');
  const conMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${monto < 0 ? '−' : ''}$${conMiles}.${decimales}`;
}
