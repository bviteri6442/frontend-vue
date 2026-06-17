/**
 * Utilidades para normalizar respuestas paginadas del backend ({ total, page, limit, data }).
 */

/** Verifica si un objeto tiene la estructura de respuesta paginada del API. */
export function esRespuestaPaginada(objeto) {
  return (
    objeto != null &&
    typeof objeto === 'object' &&
    !Array.isArray(objeto) &&
    Array.isArray(objeto.data) &&
    (typeof objeto.total === 'number' || typeof objeto.total === 'string')
  )
}

/** Convierte la respuesta del API a un formato paginado uniforme. */
export function desempaquetarPaginado(respuesta, etiquetaRecurso = 'datos') {
  if (respuesta === null || respuesta === undefined) {
    throw new Error(`No se pudieron cargar ${etiquetaRecurso}.`)
  }

  if (esRespuestaPaginada(respuesta)) {
    return {
      total: Number(respuesta.total),
      page: Number(respuesta.page ?? 1),
      limit: Number(respuesta.limit ?? respuesta.data.length),
      data: respuesta.data
    }
  }

  if (esRespuestaPaginada(respuesta?.data)) {
    const envoltorio = respuesta.data
    return {
      total: Number(envoltorio.total),
      page: Number(envoltorio.page ?? 1),
      limit: Number(envoltorio.limit ?? envoltorio.data.length),
      data: envoltorio.data
    }
  }

  const lista = Array.isArray(respuesta) ? respuesta
    : Array.isArray(respuesta?.data) ? respuesta.data
    : []

  return { total: lista.length, page: 1, limit: lista.length, data: lista }
}

/** Obtiene todos los registros recorriendo todas las páginas del servidor. */
export async function obtenerTodasLasPaginas(obtenerPagina, opciones = {}) {
  const limite = opciones.limit ?? 200
  const maxPaginas = opciones.maxPaginas ?? 100
  let pagina = 1
  let todos = []
  let total = 0

  while (pagina <= maxPaginas) {
    const resultado = await obtenerPagina({ page: pagina, limit: limite })
    total = resultado.total
    todos = todos.concat(resultado.data)
    if (resultado.data.length === 0 || todos.length >= total) break
    pagina++
  }

  return { total, data: todos }
}
