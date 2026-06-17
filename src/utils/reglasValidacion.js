import { validarCedulaEcuatoriana } from '@/utils/validadorCedula.js'

/** Reglas reutilizables para formularios Vuetify (v-form). */
export const reglasValidacion = {
  requerido: v => !!String(v ?? '').trim() || 'Campo requerido',

  soloLetras: v => !v || /^[A-ZÁÉÍÓÚÑ\s]+$/.test(String(v).trim()) || 'Solo letras en MAYÚSCULAS',

  soloNumeros: v => !v || /^\d+$/.test(v) || 'Solo dígitos numéricos',

  soloNumerosOpcional: v => !v || /^\d+$/.test(v) || 'Solo dígitos numéricos',

  min2: v => !v || String(v).length >= 2 || 'Mínimo 2 caracteres',

  max50: v => !v || String(v).length <= 50 || 'Máximo 50 caracteres',

  max200: v => !v || String(v).length <= 200 || 'Máximo 200 caracteres',

  correo: v => {
    if (!v) return true
    const s = String(v)
    if (/\s/.test(s)) return 'El email no puede contener espacios'
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(s) || 'Email no válido'
  },

  telefono: v => {
    if (!v) return true
    const t = String(v).replace(/\D/g, '')
    return (t.length >= 7 && t.length <= 10) || 'Teléfono: 7 a 10 dígitos'
  },

  cedulaODoc: v => {
    if (!v) return true
    const s = String(v).trim()
    if (s.length === 10) {
      return validarCedulaEcuatoriana(s) || 'Cédula ecuatoriana inválida'
    }
    if (s.length === 13) return /^\d{13}$/.test(s) || 'RUC: 13 dígitos numéricos'
    return 'Debe tener 10 dígitos (cédula) o 13 (RUC)'
  },

  precioPositivo: v => {
    const n = parseFloat(v)
    return (!isNaN(n) && n > 0) || 'Precio debe ser mayor a 0'
  },

  stockEntero: v => {
    const n = parseInt(v, 10)
    return (!isNaN(n) && n >= 0) || 'Stock debe ser 0 o mayor'
  },

  cantidadMin1: v => {
    const n = parseInt(v, 10)
    return (!isNaN(n) && n >= 1) || 'Cantidad mínima: 1'
  },

  contrasenaFuerte: v => {
    if (!v) return 'Contraseña requerida'
    if (/\s/.test(String(v))) return 'La contraseña no puede contener espacios'
    if (v.length < 8) return 'Mínimo 8 caracteres'
    if (!/[A-Z]/.test(v)) return 'Debe incluir una mayúscula'
    if (!/[a-z]/.test(v)) return 'Debe incluir una minúscula'
    if (!/\d/.test(v)) return 'Debe incluir un número'
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(v)) return 'Debe incluir un carácter especial'
    return true
  },

  confirmarContrasena: (original) => (v) => v === original || 'Las contraseñas no coinciden',

  rangoFechas: (desde, hasta) => () => {
    if (!desde || !hasta) return true
    return new Date(desde) <= new Date(hasta) || 'La fecha inicial no puede ser posterior a la final'
  }
}

export {
  filtroLetrasMayus as filtroLetras,
  filtroNumeros,
  filtroDescripcion,
  filtroCodigo,
  filtroEmail,
  filtroContrasena,
  filtroNombreProducto,
  filtroPrecio,
  filtroSinEspacios
} from '@/utils/normalizacionEntrada.js'
