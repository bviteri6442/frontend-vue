import api from '@/plugins/axios.js'
import { desempaquetarPaginado, obtenerTodasLasPaginas } from '@/utils/respuestaApi.js'

/** Servicio CRUD de clientes contra /api/clientes */
export const servicioCliente = {
  /** Obtiene una página de clientes con filtros opcionales de búsqueda y estado activo. */
  async obtenerPagina({ page = 1, limit = 30, search = '', activo = undefined } = {}) {
    const parametros = { page, limit }
    if (search?.trim()) parametros.search = search.trim()
    if (activo !== undefined && activo !== null) parametros.activo = String(activo)
    const respuesta = await api.get('/clientes', { params: parametros })
    return desempaquetarPaginado(respuesta.data, 'clientes')
  },

  /** Obtiene clientes; si fetchAll=true recorre todas las páginas del servidor. */
  async obtenerTodos(parametros = {}) {
    if (parametros.fetchAll) {
      const { data } = await obtenerTodasLasPaginas(
        (p) => this.obtenerPagina({ ...p, search: parametros.search, activo: parametros.activo }),
        { limit: parametros.limit ?? 200, maxPaginas: parametros.maxPaginas ?? 100 }
      )
      return data
    }
    const { data } = await this.obtenerPagina({
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 200,
      search: parametros.search,
      activo: parametros.activo
    })
    return data
  },

  /** Obtiene un cliente por su identificador. */
  async obtenerPorId(id) {
    const respuesta = await api.get(`/clientes/${id}`)
    return respuesta.data
  },

  /** Busca clientes por término de texto (primera página). */
  async buscar(termino, limite = 20) {
    const { data } = await this.obtenerPagina({ search: termino, limit: limite, page: 1 })
    return data
  },

  /** Crea un nuevo cliente. */
  async crear(datos) {
    const respuesta = await api.post('/clientes', datos)
    return respuesta.data
  },

  /** Actualiza los datos de un cliente existente. */
  async actualizar(id, datos) {
    const respuesta = await api.put(`/clientes/${id}`, datos)
    return respuesta.data
  },

  /** Reactiva un cliente marcado como inactivo. */
  async reactivar(id) {
    return this.actualizar(id, { activo: true })
  },

  /** Elimina (soft delete) un cliente por id. */
  async eliminar(id) {
    const respuesta = await api.delete(`/clientes/${id}`)
    return respuesta.data
  },

  /** Verifica si un correo electrónico está disponible (no duplicado). */
  async verificarCorreo(correo, excluirId = null) {
    const respuesta = await api.post('/clientes/check-email', { email: correo, excludeId: excluirId })
    const disponible = respuesta.data?.disponible ?? respuesta.data?.isUnique
    return {
      ...respuesta.data,
      disponible,
      isUnique: disponible !== false
    }
  }
}
