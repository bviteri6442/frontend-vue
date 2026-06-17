import api from '@/plugins/axios.js'
import { desempaquetarPaginado } from '@/utils/respuestaApi.js'

/** Servicio de roles del sistema */
export const servicioRol = {
  /** Obtiene todos los roles disponibles. */
  async obtenerTodos() {
    const respuesta = await api.get('/roles')
    return respuesta.data
  }
}

/** Servicio de logs de acceso e intentos de login */
export const servicioLogs = {
  /** Obtiene una página de intentos de inicio de sesión. */
  async obtenerIntentosLoginPagina({ page = 1, limit = 20 } = {}) {
    const respuesta = await api.get('/logs/intentos-login', { params: { page, limit } })
    return desempaquetarPaginado(respuesta.data, 'intentos login')
  },

  /** Obtiene los primeros intentos de login (lista simple). */
  async obtenerIntentosLogin(parametros = {}) {
    const { data } = await this.obtenerIntentosLoginPagina({
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 50
    })
    return data
  },

  /** Obtiene estadísticas agregadas de intentos de login. */
  async obtenerEstadisticasLogin() {
    const respuesta = await api.get('/logs/intentos-login/estadisticas')
    return respuesta.data
  },

  /** Obtiene una página de logs de errores del sistema. */
  async obtenerErroresPagina({ page = 1, limit = 20 } = {}) {
    const respuesta = await api.get('/logs/errores', { params: { page, limit } })
    const resultado = desempaquetarPaginado(respuesta.data, 'errores')
    resultado.data = resultado.data.map(error => ({
      ...error,
      fecha: error.fecha || error.fechaError,
      nivel: error.nivel || 'Error',
      tipoError: error.tipoError || '—',
      origen: error.origen || '—'
    }))
    return resultado
  },

  /** Obtiene los primeros logs de error (lista simple). */
  async obtenerErrores(parametros = {}) {
    const { data } = await this.obtenerErroresPagina({
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 100
    })
    return data
  },

  /** Obtiene estadísticas agregadas de errores del sistema. */
  async obtenerEstadisticasErrores() {
    const respuesta = await api.get('/logs/errores/estadisticas')
    return respuesta.data
  },

  /** Marca un log de error como revisado con notas opcionales. */
  async marcarErrorRevisado(id, notas = '') {
    const respuesta = await api.put(`/logs/errores/${id}/revisar`, notas)
    return respuesta.data
  }
}

/** Servicio de auditoría de acciones del sistema */
export const servicioAuditoria = {
  /** Obtiene una página de acciones auditadas. */
  async obtenerAccionesPagina({ page = 1, limit = 20 } = {}) {
    const respuesta = await api.get('/auditorias/acciones', { params: { page, limit } })
    return desempaquetarPaginado(respuesta.data, 'auditoria')
  },

  /** Obtiene las primeras acciones de auditoría (lista simple). */
  async obtenerAcciones(parametros = {}) {
    const { data } = await this.obtenerAccionesPagina({
      page: parametros.page ?? 1,
      limit: parametros.limit ?? 50
    })
    return data
  }
}

/** Servicio de registros de eliminaciones permanentes */
export const servicioEliminacion = {
  /** Obtiene una página de eliminaciones de usuarios. */
  async obtenerEliminacionesUsuariosPagina({ page = 1, limit = 15 } = {}) {
    const respuesta = await api.get('/eliminacionesusuarios', { params: { page, limit } })
    return desempaquetarPaginado(respuesta.data, 'eliminaciones usuarios')
  },

  /** Obtiene una página de eliminaciones de productos. */
  async obtenerEliminacionesProductosPagina({ page = 1, limit = 15 } = {}) {
    const respuesta = await api.get('/eliminacionesproductos', { params: { page, limit } })
    return desempaquetarPaginado(respuesta.data, 'eliminaciones productos')
  },

  /** Obtiene eliminaciones de usuarios (primera página). */
  async obtenerEliminacionesUsuarios() {
    const { data } = await this.obtenerEliminacionesUsuariosPagina({ limit: 50 })
    return data
  },

  /** Obtiene eliminaciones de productos (primera página). */
  async obtenerEliminacionesProductos() {
    const { data } = await this.obtenerEliminacionesProductosPagina({ limit: 50 })
    return data
  }
}
