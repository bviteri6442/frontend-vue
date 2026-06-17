import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * Almacén de aplicación — estado global de UI (sidebar, notificaciones, carga).
 */
export const useAlmacenAplicacion = defineStore('app', () => {
  const barraLateralAbierta = ref(true)

  /** Alterna la visibilidad expandida/colapsada del menú lateral. */
  function alternarBarraLateral() { barraLateralAbierta.value = !barraLateralAbierta.value }

  const notificacion = ref({
    mostrar: false,
    mensaje: '',
    color:   'success',
    tiempo:  3500
  })

  /** Muestra una notificación tipo snackbar en pantalla. */
  function notificar(mensaje, color = 'success', tiempo = 3500) {
    notificacion.value = { mostrar: true, mensaje, color, tiempo }
  }

  /** Notificación de operación exitosa. */
  function notificarExito(mensaje) { notificar(mensaje, 'success') }
  /** Notificación de error. */
  function notificarError(mensaje)   { notificar(mensaje, 'error') }
  /** Notificación de advertencia. */
  function notificarAdvertencia(mensaje) { notificar(mensaje, 'warning') }
  /** Notificación informativa. */
  function notificarInfo(mensaje)    { notificar(mensaje, 'info') }

  const cargaGlobal = ref(false)

  /** Activa o desactiva el indicador de carga global de la aplicación. */
  function establecerCarga(valor) { cargaGlobal.value = valor }

  return {
    barraLateralAbierta,
    alternarBarraLateral,
    notificacion,
    notificar,
    notificarExito,
    notificarError,
    notificarAdvertencia,
    notificarInfo,
    cargaGlobal,
    establecerCarga
  }
})
