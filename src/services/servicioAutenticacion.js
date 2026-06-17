import api from '@/plugins/axios.js'

/**
 * Servicio de autenticación — login y registro contra /api/auth
 */
export const servicioAutenticacion = {
  /** Inicia sesión con correo y contraseña; devuelve token y datos del usuario. */
  async iniciarSesion(correo, contrasena) {
    const respuesta = await api.post('/auth/login', { email: correo, contrasena })
    return respuesta.data
  },

  /** Registra un nuevo usuario en el sistema. */
  async registrar(datos) {
    const respuesta = await api.post('/auth/registro', datos)
    return respuesta.data
  }
}
