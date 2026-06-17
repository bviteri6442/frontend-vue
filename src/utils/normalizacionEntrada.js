/**
 * Normalización de inputs para guardar en BD (MAYÚSCULAS, sin espacios donde no aplica).
 */

/** Filtra y convierte texto a letras mayúsculas con límite de caracteres. */
export function filtroLetrasMayus(valor, max = 50) {
  return String(valor ?? '')
    .replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trimStart()
    .substring(0, max)
}

/** Filtra descripciones permitiendo letras, números y puntuación básica. */
export function filtroDescripcion(valor, max = 500) {
  return String(valor ?? '')
    .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,#\-]/g, '')
    .toUpperCase()
    .substring(0, max)
}

/** Filtra dejando solo dígitos numéricos. */
export function filtroNumeros(valor, max = 20) {
  return String(valor ?? '').replace(/\D/g, '').substring(0, max)
}

/** Filtra códigos alfanuméricos sin espacios. */
export function filtroCodigo(valor, max = 50) {
  return String(valor ?? '')
    .replace(/\s/g, '')
    .replace(/[^a-zA-Z0-9\-]/g, '')
    .toUpperCase()
    .substring(0, max)
}

/** Filtra correos electrónicos en minúsculas sin espacios. */
export function filtroEmail(valor, max = 100) {
  return String(valor ?? '').replace(/\s/g, '').toLowerCase().substring(0, max)
}

/** Elimina espacios en contraseñas (no se permiten espacios). */
export function filtroContrasena(valor, max = 128) {
  return filtroSinEspacios(valor, max)
}

/** Elimina todos los espacios del valor. */
export function filtroSinEspacios(valor, max = 200) {
  return String(valor ?? '').replace(/\s/g, '').substring(0, max)
}

/** Filtra nombres de producto: letras, números y espacios. */
export function filtroNombreProducto(valor, max = 100) {
  return String(valor ?? '')
    .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trimStart()
    .substring(0, max)
}

/** Filtra valores de precio permitiendo un solo punto decimal. */
export function filtroPrecio(valor) {
  const s = String(valor ?? '').replace(/[^\d.]/g, '')
  const partes = s.split('.')
  if (partes.length > 2) return partes[0] + '.' + partes.slice(1).join('')
  return s.substring(0, 12)
}

/** Normaliza campos de texto a MAYÚSCULAS antes de enviar al servidor. */
export function normalizarPayloadTexto(objeto, camposLetras = []) {
  const salida = { ...objeto }
  for (const campo of camposLetras) {
    if (salida[campo] != null && typeof salida[campo] === 'string') {
      salida[campo] = salida[campo].trim().toUpperCase()
    }
  }
  return salida
}
