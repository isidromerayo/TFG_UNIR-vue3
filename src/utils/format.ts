// useGrouping: true fuerza el separador de miles (los datos ICU minimos
// de algunos entornos devuelven agrupacion vacia con el 'auto' por defecto).
const formatoMoneda = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: true });
const formatoFecha = new Intl.DateTimeFormat('es-ES');

/** Importe en EUR segun es-ES; null/undefined/NaN -> ''. */
export function formatoMonedaTexto(valor: number | string | null | undefined): string {
  if (valor === null || valor === undefined || valor === '') {
    return '';
  }
  const numero = typeof valor === 'string' ? Number(valor) : valor;
  return Number.isFinite(numero) ? formatoMoneda.format(numero) : '';
}

/** Fecha ISO del backend a es-ES; vacio/invalido -> ''. */
export function formatoFechaTexto(valor: string | Date | null | undefined): string {
  if (!valor) {
    return '';
  }
  const fecha = valor instanceof Date ? valor : new Date(valor);
  return Number.isNaN(fecha.getTime()) ? '' : formatoFecha.format(fecha);
}
