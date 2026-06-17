import { ref, watch, onMounted } from 'vue'

/**
 * Composable para tablas con paginación y búsqueda en el backend (page, limit, search).
 */
export function useTablaServidor(obtenerPagina, opciones = {}) {
  const tamanoPagina = opciones.tamanoPagina ?? 15
  const elementos = ref([])
  const cargando = ref(false)
  const total = ref(0)
  const pagina = ref(1)
  const busqueda = ref('')
  const parametrosExtra = ref(opciones.parametros || {})

  let temporizadorDebounce = null

  /** Carga los datos de la página actual desde el servidor. */
  async function cargar() {
    cargando.value = true
    try {
      const resultado = await obtenerPagina({
        page: pagina.value,
        limit: tamanoPagina,
        search: busqueda.value?.trim() || '',
        ...parametrosExtra.value
      })
      elementos.value = Array.isArray(resultado?.data) ? resultado.data : []
      total.value = Number(resultado?.total ?? elementos.value.length)
    } catch (error) {
      elementos.value = []
      total.value = 0
      throw error
    } finally {
      cargando.value = false
    }
  }

  /** Reinicia a página 1 y recarga tras un debounce al escribir en el buscador. */
  function alEscribirBusqueda() {
    clearTimeout(temporizadorDebounce)
    temporizadorDebounce = setTimeout(() => {
      pagina.value = 1
      cargar()
    }, opciones.milisegundosDebounce ?? 400)
  }

  /** Fusiona filtros adicionales y recarga la tabla desde la página 1. */
  function establecerParametros(parametros) {
    parametrosExtra.value = { ...parametrosExtra.value, ...parametros }
    pagina.value = 1
    return cargar()
  }

  watch(pagina, () => cargar())

  onMounted(cargar)

  /** Calcula el total de páginas según el total de registros y el tamaño de página. */
  const totalPaginas = () => Math.max(1, Math.ceil(total.value / tamanoPagina))

  return {
    elementos,
    cargando,
    total,
    pagina,
    tamanoPagina,
    busqueda,
    cargar,
    alEscribirBusqueda,
    establecerParametros,
    totalPaginas
  }
}
