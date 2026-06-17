import axios from 'axios'
import router from '@/router/index.js'

/**
 * Instancia Axios configurada con:
 * - Base URL desde variable de entorno
 * - Timeout de 10 segundos
 * - Interceptor de request: inyecta JWT automáticamente
 * - Interceptor de response: manejo global de errores 401/403/500
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:56397/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// ── REQUEST INTERCEPTOR ──────────────────────────────────────────────────────
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    if (import.meta.env.DEV && import.meta.env.VITE_API_DEBUG === 'true') {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`)
    }
    return config
  },
  error => Promise.reject(error)
)

// ── RESPONSE INTERCEPTOR ─────────────────────────────────────────────────────
api.interceptors.response.use(
  response => response,
  error => {
    const status = error.response?.status
    const message = error.response?.data?.message ||
                    error.response?.data?.mensaje ||
                    error.message

    if (status === 401) {
      console.warn('[API] Sesión expirada (401) — redirigiendo a login')
      localStorage.removeItem('authToken')
      localStorage.removeItem('currentUser')
      router.push('/login')
    } else if (status === 403) {
      console.warn('[API] Acceso denegado (403)')
    } else if (status >= 500) {
      console.error('[API] Error del servidor', status)
    }

    // Normalizar el error para que los servicios puedan usarlo
    const normalizedError = new Error(message || 'Error desconocido')
    normalizedError.status = status
    normalizedError.originalError = error
    return Promise.reject(normalizedError)
  }
)

export default api
