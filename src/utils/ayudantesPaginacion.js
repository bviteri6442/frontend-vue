/**
 * Utilidades para paginación de tablas con ventana deslizante de botones.
 */

const TAMANIO_VENTANA = 10

/** Limita el número de página al rango válido (1 … totalPaginas). */
export function limitarPagina(pagina, totalPaginas) {
  const total = Math.max(1, totalPaginas)
  return Math.min(Math.max(1, pagina || 1), total)
}

/** Devuelve los números de página visibles desde la página actual hacia adelante. */
export function obtenerPaginasVisibles(actual, totalPaginas, tamanoVentana = TAMANIO_VENTANA) {
  if (totalPaginas <= 0) return []
  if (totalPaginas <= tamanoVentana) {
    return Array.from({ length: totalPaginas }, (_, i) => i + 1)
  }

  let inicio = limitarPagina(actual, totalPaginas)
  let fin = Math.min(totalPaginas, inicio + tamanoVentana - 1)

  if (fin - inicio + 1 < tamanoVentana) {
    inicio = Math.max(1, fin - tamanoVentana + 1)
  }

  return Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i)
}

/** Indica si debe mostrarse el botón para ir a la primera página. */
export function mostrarBotonPrimeraPagina(actual, totalPaginas, tamanoVentana = TAMANIO_VENTANA) {
  const paginas = obtenerPaginasVisibles(actual, totalPaginas, tamanoVentana)
  return paginas.length > 0 && paginas[0] > 1
}

/** Indica si debe mostrarse el botón para ir a la última página. */
export function mostrarBotonUltimaPagina(actual, totalPaginas, tamanoVentana = TAMANIO_VENTANA) {
  const paginas = obtenerPaginasVisibles(actual, totalPaginas, tamanoVentana)
  return paginas.length > 0 && paginas[paginas.length - 1] < totalPaginas
}

/** Indica si hay puntos suspensivos entre la página 1 y la ventana visible. */
export function mostrarPuntosDespuesPrimera(actual, totalPaginas, tamanoVentana = TAMANIO_VENTANA) {
  const paginas = obtenerPaginasVisibles(actual, totalPaginas, tamanoVentana)
  return paginas.length > 0 && paginas[0] > 2
}

/** Indica si hay puntos suspensivos entre la ventana visible y la última página. */
export function mostrarPuntosAntesUltima(actual, totalPaginas, tamanoVentana = TAMANIO_VENTANA) {
  const paginas = obtenerPaginasVisibles(actual, totalPaginas, tamanoVentana)
  return paginas.length > 0 && paginas[paginas.length - 1] < totalPaginas - 1
}

/** Devuelve saltos rápidos de página (10, 100, 1000) según el total de páginas. */
export function obtenerPaginasSalto(totalPaginas) {
  const saltos = []
  if (totalPaginas >= 10) saltos.push(10)
  if (totalPaginas >= 100) saltos.push(100)
  if (totalPaginas >= 1000) saltos.push(1000)
  return saltos
}
