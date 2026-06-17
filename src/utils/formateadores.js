/**
 * Formateadores de datos reutilizables en toda la aplicación.
 */

/** Formatea un número como moneda ecuatoriana (USD). */
export function formatearMoneda(monto) {
  if (monto === null || monto === undefined) return '$0.00'
  return new Intl.NumberFormat('es-EC', {
    style:                 'currency',
    currency:              'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(monto)
}

/** Formatea una fecha ISO a formato legible en español. */
export function formatearFecha(fecha, conHora = false) {
  if (!fecha) return '—'
  const d = new Date(fecha)
  if (isNaN(d.getTime())) return '—'

  const opciones = {
    day:   '2-digit',
    month: '2-digit',
    year:  'numeric',
    ...(conHora && { hour: '2-digit', minute: '2-digit' })
  }
  return d.toLocaleDateString('es-EC', opciones)
}

/** Formatea una fecha ISO mostrando solo la fecha (sin hora). */
export function formatearFechaCorta(fecha) {
  return formatearFecha(fecha, false)
}

/** Formatea un número de teléfono ecuatoriano. */
export function formatearTelefono(telefono) {
  if (!telefono) return '—'
  const limpio = telefono.replace(/\D/g, '')
  if (limpio.length === 10) {
    return `${limpio.slice(0, 4)}-${limpio.slice(4, 7)}-${limpio.slice(7)}`
  }
  return telefono
}

/** Trunca texto largo agregando puntos suspensivos al final. */
export function truncarTexto(texto, longitudMaxima = 50) {
  if (!texto) return ''
  return texto.length > longitudMaxima ? texto.substring(0, longitudMaxima) + '...' : texto
}

/** Capitaliza la primera letra de cada palabra del texto. */
export function capitalizarTexto(cadena) {
  if (!cadena) return ''
  return cadena
    .toLowerCase()
    .split(' ')
    .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ')
}
