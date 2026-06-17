import api from '@/plugins/axios.js'
import { desempaquetarPaginado } from '@/utils/respuestaApi.js'

/** Servicio CRUD de usuarios contra /api/usuarios */
export const servicioUsuario = {
  /** Obtiene una página de usuarios con búsqueda opcional. */
  async obtenerPagina({ page = 1, limit = 15, search = '', activo = undefined } = {}) {
    const parametros = { page, limit }
    if (search?.trim()) parametros.search = search.trim()
    if (activo !== undefined && activo !== null) parametros.activo = String(activo)
    const respuesta = await api.get('/usuarios', { params: parametros })
    return desempaquetarPaginado(respuesta.data, 'usuarios')
  },

  /** Obtiene la primera página de usuarios. */
  async obtenerTodos(parametros = {}) {
    const { data } = await this.obtenerPagina({
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 200,
      search: parametros.search
    })
    return data
  },

  /** Obtiene un usuario por su identificador. */
  async obtenerPorId(id) {
    const respuesta = await api.get(`/usuarios/${id}`)
    return respuesta.data
  },

  /** Crea un nuevo usuario. */
  async crear(datos) {
    const respuesta = await api.post('/usuarios', datos)
    return respuesta.data
  },

  /** Actualiza los datos de un usuario existente. */
  async actualizar(id, datos) {
    const respuesta = await api.put(`/usuarios/${id}`, datos)
    return respuesta.data
  },

  /** Actualiza solo la URL de imagen del usuario. */
  async actualizarImagen(id, imagenUrl) {
    const respuesta = await api.patch(`/usuarios/${id}/imagen`, { imagenUrl })
    return respuesta.data
  },

  /** Reactiva un usuario marcado como inactivo. */
  async reactivar(id) {
    return this.actualizar(id, { activo: true })
  },

  /** Elimina un usuario (desactiva o elimina permanentemente si ya está inactivo). */
  async eliminar(id, motivo = '') {
    const respuesta = await api.delete(`/usuarios/${id}`, { params: { motivo } })
    return respuesta.data
  },

  /** Desbloquea una cuenta de usuario bloqueada por intentos fallidos. */
  async desbloquear(id) {
    const respuesta = await api.post(`/usuarios/${id}/desbloquear`)
    return respuesta.data
  },

  /** Verifica si un correo electrónico está disponible (no duplicado). */
  async verificarCorreo(correo, excluirId = null) {
    const respuesta = await api.post('/usuarios/check-email', { email: correo, excludeId: excluirId })
    const disponible = respuesta.data?.disponible ?? respuesta.data?.isUnique
    return {
      ...respuesta.data,
      disponible,
      isUnique: disponible !== false
    }
  }
}
