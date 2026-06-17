import api from '@/plugins/axios.js'
import { desempaquetarPaginado, obtenerTodasLasPaginas } from '@/utils/respuestaApi.js'

/** Servicio de ventas/facturas contra /api/ventas */
export const servicioVenta = {
  /** Obtiene una página de ventas aplicando filtros de fecha, estado, búsqueda, etc. */
  async obtenerPagina(filtros = {}) {
    const parametros = {}
    if (filtros.page) parametros.page = filtros.page
    if (filtros.limit) parametros.limit = filtros.limit
    if (filtros.fechaInicio) parametros.fechaInicio = filtros.fechaInicio
    if (filtros.fechaFin) parametros.fechaFin = filtros.fechaFin
    if (filtros.estado) parametros.estado = filtros.estado
    if (filtros.search) parametros.search = filtros.search
    if (filtros.usuarioId) parametros.usuarioId = filtros.usuarioId
    if (filtros.clienteId) parametros.clienteId = filtros.clienteId

    const respuesta = await api.get('/ventas', { params: parametros })
    return desempaquetarPaginado(respuesta.data, 'ventas')
  },

  /** Obtiene ventas; si fetchAll=true recorre todas las páginas del servidor. */
  async obtenerTodos(filtros = {}) {
    if (filtros.fetchAll) {
      const { data } = await obtenerTodasLasPaginas(
        (p) => this.obtenerPagina({ ...filtros, ...p, limit: filtros.limit ?? 200 }),
        { limit: filtros.limit ?? 200, maxPaginas: filtros.maxPaginas ?? 100 }
      )
      return data
    }
    const { data } = await this.obtenerPagina({
      ...filtros,
      page: filtros.page ?? 1,
      limit: filtros.limit ?? 200
    })
    return data
  },

  /** Obtiene una venta por su identificador. */
  async obtenerPorId(id) {
    const respuesta = await api.get(`/ventas/${id}`)
    return respuesta.data
  },

  /** Obtiene una venta por número de factura. */
  async obtenerPorNumero(numeroFactura) {
    const respuesta = await api.get(`/ventas/numero/${numeroFactura}`)
    return respuesta.data
  },

  /** Obtiene las ventas del mes calendario actual. */
  async obtenerVentasMesActual() {
    const respuesta = await api.get('/ventas/mes-actual')
    return respuesta.data
  },

  /** Registra una nueva venta/factura. */
  async crear(datos) {
    const respuesta = await api.post('/ventas', datos)
    return respuesta.data
  },

  /** Actualiza las cantidades de los detalles de una venta existente. */
  async actualizarCantidad(id, detalles) {
    const respuesta = await api.put(`/ventas/${id}/cantidad`, { detalles })
    return respuesta.data
  },

  /** Anula una venta (eliminación lógica). */
  async eliminarSuave(id) {
    const respuesta = await api.put(`/ventas/${id}/eliminar`)
    return respuesta.data
  },

  /** Restaura una venta previamente anulada. */
  async reinsertar(id) {
    const respuesta = await api.put(`/ventas/${id}/reinsertar`)
    return respuesta.data
  },

  /** Obtiene una página de ventas eliminadas/anuladas. */
  async obtenerEliminadasPagina({ page = 1, limit = 15 } = {}) {
    const respuesta = await api.get('/ventas/eliminadas/lista', { params: { page, limit } })
    return desempaquetarPaginado(respuesta.data, 'ventas eliminadas')
  },

  /** Obtiene la primera página de ventas eliminadas. */
  async obtenerEliminadas(parametros = {}) {
    const { data } = await this.obtenerEliminadasPagina({ page: 1, limit: parametros.limit ?? 50 })
    return data
  },

  /** Descarga el PDF de una factura por número de factura. */
  async obtenerPDF(numeroFactura) {
    const respuesta = await api.get(`/ventas/numero/${numeroFactura}/pdf`, { responseType: 'blob' })
    return respuesta.data
  },

  /** Descarga el PDF de una factura por id de venta. */
  async obtenerPDFPorId(idVenta) {
    const respuesta = await api.get(`/ventas/${idVenta}/pdf`, { responseType: 'blob' })
    return respuesta.data
  }
}
