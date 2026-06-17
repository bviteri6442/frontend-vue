import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/**
 * Almacén de autenticación — gestiona token JWT y usuario en sesión.
 * Persiste en localStorage: authToken, currentUser
 */
export const useAlmacenAutenticacion = defineStore('auth', () => {
  const token = ref(localStorage.getItem('authToken') || null)
  const usuarioActual = ref(
    (() => {
      try { return JSON.parse(localStorage.getItem('currentUser') || 'null') }
      catch { return null }
    })()
  )

  const estaAutenticado = computed(() => !!token.value)
  const esAdministrador = computed(() => {
    const rol = usuarioActual.value?.rol?.toLowerCase() ||
                usuarioActual.value?.rolNombre?.toLowerCase() || ''
    return rol === 'admin' || rol === 'administrador'
  })
  const nombreCompletoUsuario = computed(() => {
    if (!usuarioActual.value) return 'Usuario'
    const nombre   = usuarioActual.value.nombre        || ''
    const apellido = usuarioActual.value.apellido      || ''
    const nombre2  = usuarioActual.value.nombreCompleto|| ''
    return nombre2 || `${nombre} ${apellido}`.trim() || 'Usuario'
  })
  const rolUsuario = computed(() => usuarioActual.value?.rol || usuarioActual.value?.rolNombre || '')
  const idUsuario  = computed(() => usuarioActual.value?.usuarioId || usuarioActual.value?.id || null)

  /** Guarda token y datos del usuario tras un login exitoso. */
  function establecerSesion(respuestaLogin) {
    const jwt = respuestaLogin.token
    token.value = jwt
    localStorage.setItem('authToken', jwt)

    const usuario = {
      usuarioId:      respuestaLogin.usuarioId,
      nombre:         respuestaLogin.nombre         || respuestaLogin.nombreCompleto?.split(' ')[0] || '',
      apellido:       respuestaLogin.apellido       || respuestaLogin.nombreCompleto?.split(' ')[1] || '',
      nombreCompleto: respuestaLogin.nombreCompleto || '',
      correo:         respuestaLogin.correo         || respuestaLogin.email || '',
      rol:            respuestaLogin.rol            || '',
      rolNombre:      respuestaLogin.rolNombre      || respuestaLogin.rol || '',
      imagenUrl:      respuestaLogin.imagenUrl      || respuestaLogin.ImagenUrl || null
    }
    usuarioActual.value = usuario
    localStorage.setItem('currentUser', JSON.stringify(usuario))
  }

  /** Fusiona campos parciales sobre el usuario en sesión. */
  function actualizarUsuario(parcial) {
    if (!usuarioActual.value) return
    usuarioActual.value = { ...usuarioActual.value, ...parcial }
    localStorage.setItem('currentUser', JSON.stringify(usuarioActual.value))
  }

  /** Elimina token y usuario de memoria y localStorage. */
  function limpiarSesion() {
    token.value       = null
    usuarioActual.value = null
    localStorage.removeItem('authToken')
    localStorage.removeItem('currentUser')
  }

  return {
    token,
    usuarioActual,
    estaAutenticado,
    esAdministrador,
    nombreCompletoUsuario,
    rolUsuario,
    idUsuario,
    establecerSesion,
    actualizarUsuario,
    limpiarSesion
  }
})
