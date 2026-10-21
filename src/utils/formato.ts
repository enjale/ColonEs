// Montos en USD con 2 decimales y separador de miles: 1200 → "$1,200.00"
export function formatoMonto(monto: number): string {
  const [entero, decimales] = Math.abs(monto).toFixed(2).split('.');
  const conMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${monto < 0 ? '−' : ''}$${conMiles}.${decimales}`;
}
