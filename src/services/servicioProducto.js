import api from '@/plugins/axios.js'
import { desempaquetarPaginado } from '@/utils/respuestaApi.js'

/** Servicio CRUD de productos contra /api/productos */
export const servicioProducto = {
  /** Obtiene una página de productos con búsqueda opcional. */
  async obtenerPagina({ page = 1, limit = 15, search = '', codigo = '', soloCatalogo = false, activo = undefined } = {}) {
    const parametros = { page, limit }
    if (search?.trim()) parametros.search = search.trim()
    if (codigo?.trim()) parametros.codigo = codigo.trim()
    if (soloCatalogo) parametros.soloCatalogo = true
    if (activo !== undefined && activo !== null) parametros.activo = String(activo)
    const respuesta = await api.get('/productos', { params: parametros })
    return desempaquetarPaginado(respuesta.data, 'productos')
  },

  /** Obtiene la primera página de productos (preferir obtenerPagina en listados). */
  async obtenerTodos(parametros = {}) {
    const { data } = await this.obtenerPagina({
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 200,
      search: parametros.search
    })
    return data
  },

  /** Obtiene un producto por su identificador. */
  async obtenerPorId(id) {
    const respuesta = await api.get(`/productos/${id}`)
    return respuesta.data
  },

  /** Crea un nuevo producto. */
  async crear(datos) {
    const respuesta = await api.post('/productos', datos)
    return respuesta.data
  },

  /** Actualiza los datos de un producto existente. */
  async actualizar(id, datos) {
    const respuesta = await api.put(`/productos/${id}`, datos)
    return respuesta.data
  },

  /** Actualiza solo la URL de imagen del producto. */
  async actualizarImagen(id, imagenUrl) {
    const respuesta = await api.patch(`/productos/${id}/imagen`, { imagenUrl })
    return respuesta.data
  },

  /** Reactiva un producto marcado como inactivo. */
  async reactivar(id) {
    return this.actualizar(id, { activo: true })
  },

  /** Elimina un producto (desactiva o elimina permanentemente si ya está inactivo). */
  async eliminar(id, motivo = '') {
    const respuesta = await api.delete(`/productos/${id}`, { params: { motivo } })
    return respuesta.data
  }
}
