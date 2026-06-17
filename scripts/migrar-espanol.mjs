import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const srcDir = path.join(__dirname, '..', 'src')

const skip = new Set([
  'servicioAutenticacion.js', 'servicioCliente.js', 'servicioProducto.js',
  'servicioUsuario.js', 'servicioVenta.js', 'servicioCloudinary.js', 'serviciosVarios.js',
  'almacenAutenticacion.js', 'almacenAplicacion.js',
  'formateadores.js', 'reglasValidacion.js', 'validadorCedula.js',
  'normalizacionEntrada.js', 'respuestaApi.js', 'ayudantesPaginacion.js',
  'useTablaServidor.js'
])

const replacements = [
  [/@\/stores\/auth\.store\.js/g, '@/stores/almacenAutenticacion.js'],
  [/@\/stores\/app\.store\.js/g, '@/stores/almacenAplicacion.js'],
  [/useAuthStore/g, 'useAlmacenAutenticacion'],
  [/useAppStore/g, 'useAlmacenAplicacion'],
  [/@\/services\/authService\.js/g, '@/services/servicioAutenticacion.js'],
  [/authService/g, 'servicioAutenticacion'],
  [/@\/services\/clienteService\.js/g, '@/services/servicioCliente.js'],
  [/clienteService/g, 'servicioCliente'],
  [/@\/services\/productoService\.js/g, '@/services/servicioProducto.js'],
  [/productoService/g, 'servicioProducto'],
  [/@\/services\/usuarioService\.js/g, '@/services/servicioUsuario.js'],
  [/usuarioService/g, 'servicioUsuario'],
  [/@\/services\/ventaService\.js/g, '@/services/servicioVenta.js'],
  [/ventaService/g, 'servicioVenta'],
  [/@\/services\/cloudinaryService\.js/g, '@/services/servicioCloudinary.js'],
  [/uploadToCloudinary/g, 'subirImagenCloudinary'],
  [/@\/services\/otrosServices\.js/g, '@/services/serviciosVarios.js'],
  [/logsService/g, 'servicioLogs'],
  [/auditoriaService/g, 'servicioAuditoria'],
  [/eliminacionService/g, 'servicioEliminacion'],
  [/rolService/g, 'servicioRol'],
  [/@\/composables\/useServerTable\.js/g, '@/composables/useTablaServidor.js'],
  [/useServerTable/g, 'useTablaServidor'],
  [/@\/utils\/formatters\.js/g, '@/utils/formateadores.js'],
  [/formatCurrency/g, 'formatearMoneda'],
  [/formatDateShort/g, 'formatearFechaCorta'],
  [/formatDate/g, 'formatearFecha'],
  [/@\/utils\/validationRules\.js/g, '@/utils/reglasValidacion.js'],
  [/\brules\b/g, 'reglasValidacion'],
  [/@\/utils\/inputNormalization\.js/g, '@/utils/normalizacionEntrada.js'],
  [/@\/utils\/cedulaValidator\.js/g, '@/utils/validadorCedula.js'],
  [/@\/utils\/paginationHelpers\.js/g, '@/utils/ayudantesPaginacion.js'],
  [/clampPage/g, 'limitarPagina'],
  [/getVisiblePages/g, 'obtenerPaginasVisibles'],
  [/getJumpPages/g, 'obtenerPaginasSalto'],
  [/showFirstPageButton/g, 'mostrarBotonPrimeraPagina'],
  [/showLastPageButton/g, 'mostrarBotonUltimaPagina'],
  [/showEllipsisAfterFirst/g, 'mostrarPuntosDespuesPrimera'],
  [/showEllipsisBeforeLast/g, 'mostrarPuntosAntesUltima'],
  [/servicioAutenticacion\.login/g, 'servicioAutenticacion.iniciarSesion'],
  [/servicioCliente\.getPage/g, 'servicioCliente.obtenerPagina'],
  [/servicioCliente\.getAll/g, 'servicioCliente.obtenerTodos'],
  [/servicioCliente\.getById/g, 'servicioCliente.obtenerPorId'],
  [/servicioCliente\.create/g, 'servicioCliente.crear'],
  [/servicioCliente\.update/g, 'servicioCliente.actualizar'],
  [/servicioCliente\.delete/g, 'servicioCliente.eliminar'],
  [/servicioCliente\.checkEmail/g, 'servicioCliente.verificarCorreo'],
  [/servicioProducto\.getPage/g, 'servicioProducto.obtenerPagina'],
  [/servicioProducto\.create/g, 'servicioProducto.crear'],
  [/servicioProducto\.update/g, 'servicioProducto.actualizar'],
  [/servicioProducto\.delete/g, 'servicioProducto.eliminar'],
  [/servicioUsuario\.getPage/g, 'servicioUsuario.obtenerPagina'],
  [/servicioUsuario\.create/g, 'servicioUsuario.crear'],
  [/servicioUsuario\.update/g, 'servicioUsuario.actualizar'],
  [/servicioUsuario\.delete/g, 'servicioUsuario.eliminar'],
  [/servicioUsuario\.checkEmail/g, 'servicioUsuario.verificarCorreo'],
  [/servicioVenta\.getPage/g, 'servicioVenta.obtenerPagina'],
  [/servicioVenta\.getAll/g, 'servicioVenta.obtenerTodos'],
  [/servicioVenta\.getById/g, 'servicioVenta.obtenerPorId'],
  [/servicioVenta\.create/g, 'servicioVenta.crear'],
  [/servicioVenta\.updateCantidad/g, 'servicioVenta.actualizarCantidad'],
  [/servicioVenta\.softDelete/g, 'servicioVenta.eliminarSuave'],
  [/servicioVenta\.getEliminadasPage/g, 'servicioVenta.obtenerEliminadasPagina'],
  [/servicioVenta\.getPDFById/g, 'servicioVenta.obtenerPDFPorId'],
  [/servicioVenta\.getPDF/g, 'servicioVenta.obtenerPDF'],
  [/servicioRol\.getAll/g, 'servicioRol.obtenerTodos'],
  [/servicioLogs\.getIntentosLoginPage/g, 'servicioLogs.obtenerIntentosLoginPagina'],
  [/servicioLogs\.getEstadisticasLogin/g, 'servicioLogs.obtenerEstadisticasLogin'],
  [/servicioLogs\.getErrorLogs/g, 'servicioLogs.obtenerErrores'],
  [/servicioLogs\.getEstadisticasErrores/g, 'servicioLogs.obtenerEstadisticasErrores'],
  [/servicioAuditoria\.getAccionesPage/g, 'servicioAuditoria.obtenerAccionesPagina'],
  [/servicioEliminacion\.getEliminacionesUsuariosPage/g, 'servicioEliminacion.obtenerEliminacionesUsuariosPagina'],
  [/servicioEliminacion\.getEliminacionesProductosPage/g, 'servicioEliminacion.obtenerEliminacionesProductosPagina'],
  [/const authStore =/g, 'const almacenAutenticacion ='],
  [/const appStore =/g, 'const almacenAplicacion ='],
  [/authStore\./g, 'almacenAutenticacion.'],
  [/appStore\./g, 'almacenAplicacion.'],
  [/almacenAutenticacion\.setSession/g, 'almacenAutenticacion.establecerSesion'],
  [/almacenAutenticacion\.clearSession/g, 'almacenAutenticacion.limpiarSesion'],
  [/almacenAutenticacion\.isAdmin/g, 'almacenAutenticacion.esAdministrador'],
  [/almacenAutenticacion\.isAuthenticated/g, 'almacenAutenticacion.estaAutenticado'],
  [/almacenAutenticacion\.userFullName/g, 'almacenAutenticacion.nombreCompletoUsuario'],
  [/almacenAutenticacion\.currentUser/g, 'almacenAutenticacion.usuarioActual'],
  [/almacenAplicacion\.notifySuccess/g, 'almacenAplicacion.notificarExito'],
  [/almacenAplicacion\.notifyError/g, 'almacenAplicacion.notificarError'],
  [/almacenAplicacion\.notifyWarning/g, 'almacenAplicacion.notificarAdvertencia'],
  [/almacenAplicacion\.notifyInfo/g, 'almacenAplicacion.notificarInfo'],
  [/almacenAplicacion\.notify\(/g, 'almacenAplicacion.notificar('],
  [/almacenAplicacion\.snackbar\.show/g, 'almacenAplicacion.notificacion.mostrar'],
  [/almacenAplicacion\.snackbar\.message/g, 'almacenAplicacion.notificacion.mensaje'],
  [/almacenAplicacion\.snackbar\.color/g, 'almacenAplicacion.notificacion.color'],
  [/almacenAplicacion\.snackbar\.timeout/g, 'almacenAplicacion.notificacion.tiempo'],
  [/almacenAplicacion\.toggleSidebar/g, 'almacenAplicacion.alternarBarraLateral'],
  [/almacenAplicacion\.sidebarOpen/g, 'almacenAplicacion.barraLateralAbierta'],
  [/reglasValidacion\.required/g, 'reglasValidacion.requerido'],
  [/reglasValidacion\.email/g, 'reglasValidacion.correo'],
  [/reglasValidacion\.passwordFuerte/g, 'reglasValidacion.contrasenaFuerte'],
  [/\br\.required\b/g, 'r.requerido'],
  [/\br\.email\b/g, 'r.correo'],
  [/\br\.passwordFuerte\b/g, 'r.contrasenaFuerte'],
  [/reglasValidacion as r/g, 'reglasValidacion as r'],
  [/\bonSearchInput\b/g, 'alEscribirBusqueda'],
  [/\buseTablaServidor\(\s*\n?\s*\{\s*\n?\s*items,/g, 'useTablaServidor({\n  elementos: items,'],
]

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(p)
    else if (/\.(vue|js)$/.test(ent.name) && !skip.has(ent.name)) {
      let c = fs.readFileSync(p, 'utf8')
      const orig = c
      for (const [from, to] of replacements) c = c.replace(from, to)
      if (c !== orig) {
        fs.writeFileSync(p, c)
        console.log('updated', path.relative(srcDir, p))
      }
    }
  }
}

walk(srcDir)
