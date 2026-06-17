<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Nueva Venta</div>
        <div class="page-subtitle">Registrar nueva factura</div>
      </div>
      <v-btn variant="tonal" color="primary" rounded="lg" prepend-icon="mdi-arrow-left" :disabled="procesando" @click="irAtras">
        Volver
      </v-btn>
    </div>

    <v-row>
      <v-col cols="12" lg="7">
        <v-card rounded="xl" elevation="1" class="mb-4">
          <v-card-title class="pa-4 pb-3" style="color:#1B5E20; font-weight:700; font-size:15px;">
            <v-icon icon="mdi-account" class="mr-2" color="primary" />
            1. Cliente
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-4">
            <v-btn color="primary" variant="tonal" rounded="lg" block size="large" prepend-icon="mdi-account-search" @click="clienteModal = true">
              Seleccionar Cliente
            </v-btn>
            <div v-if="selectedCliente" class="mt-3 pa-3 rounded-lg d-flex align-center gap-3" style="background:#E8F5E9;">
              <EntityAvatar :name="selectedCliente.nombre" :second-name="selectedCliente.apellido" :size="40" />
              <div class="flex-grow-1">
                <div class="font-weight-semibold">{{ selectedCliente.label }}</div>
                <div class="text-caption">{{ selectedCliente.documento }} · {{ selectedCliente.email }}</div>
              </div>
              <v-btn icon="mdi-close" variant="text" size="small" @click="pedirQuitarCliente" />
            </div>
          </v-card-text>
        </v-card>

        <v-card rounded="xl" elevation="1" class="mb-4">
          <v-card-title class="pa-4 pb-3" style="color:#1B5E20; font-weight:700; font-size:15px;">
            <v-icon icon="mdi-package-variant-closed" class="mr-2" color="primary" />
            2. Agregar productos
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-4">
            <v-row dense align="center">
              <v-col cols="12" sm="6">
                <v-btn color="primary" variant="outlined" rounded="lg" block prepend-icon="mdi-magnify" @click="productoModal = true">
                  Seleccionar Producto
                </v-btn>
              </v-col>
              <v-col cols="6" sm="3">
                <v-text-field
                  v-model.number="cantidadAgregar"
                  label="Cantidad"
                  type="number"
                  min="1"
                  variant="outlined"
                  density="compact"
                  rounded="lg"
                  hide-details
                />
              </v-col>
              <v-col cols="6" sm="3">
                <v-btn
                  color="primary"
                  rounded="lg"
                  block
                  prepend-icon="mdi-plus"
                  :disabled="!productoPendiente"
                  @click="agregarProductoPendiente"
                >
                  Añadir
                </v-btn>
              </v-col>
            </v-row>
            <div v-if="productoPendiente" class="mt-3 pa-3 rounded-lg d-flex align-center gap-3" style="background:#F1F8E9;">
              <EntityAvatar :src="productoPendiente.imagenUrl" :name="productoPendiente.nombre" :size="44" />
              <div>
                <div class="font-weight-medium">{{ productoPendiente.nombre }}</div>
                <div class="text-caption">Stock: {{ productoPendiente.stock }} — {{ formatearMoneda(productoPendiente.precio) }}</div>
              </div>
            </div>

            <v-table v-if="carrito.length" density="compact" class="mt-4 rounded-lg">
              <thead>
                <tr style="background:#1B5E20;">
                  <th class="text-white">Producto</th>
                  <th class="text-white text-center">Cant.</th>
                  <th class="text-white text-right">Subtotal</th>
                  <th class="text-white text-center"></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, i) in carrito" :key="item.productoId">
                  <td>{{ item.nombre }}</td>
                  <td class="text-center" style="min-width:90px;">
                    <v-text-field
                      :model-value="item.cantidad"
                      type="number"
                      min="1"
                      :max="item.stock"
                      variant="outlined"
                      density="compact"
                      hide-details
                      class="qty-field"
                      @update:model-value="v => actualizarCantidad(i, v)"
                    />
                  </td>
                  <td class="text-right">{{ formatearMoneda(item.precio * item.cantidad) }}</td>
                  <td class="text-center">
                    <v-btn icon="mdi-delete" variant="text" size="small" color="error" @click="pedirQuitarProducto(i)" />
                  </td>
                </tr>
              </tbody>
            </v-table>
            <div v-else class="text-center text-medium-emphasis py-6">Sin productos en el detalle</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="5">
        <v-card rounded="xl" elevation="1" style="position:sticky; top:84px;">
          <v-card-title class="pa-4 pb-3" style="color:#1B5E20; font-weight:700; font-size:15px;">
            <v-icon icon="mdi-cart" class="mr-2" color="primary" />
            3. Resumen
            <v-spacer />
            <v-chip size="small" color="primary" variant="tonal" label>{{ carrito.length }} ítem(s)</v-chip>
          </v-card-title>
          <v-divider />
          <div class="pa-4">
            <div class="d-flex justify-space-between text-body-2 mb-1">
              <span>Subtotal:</span><span>{{ formatearMoneda(subtotal) }}</span>
            </div>
            <div class="d-flex align-center justify-space-between mb-3">
              <span class="text-body-2">IVA:</span>
              <v-btn-toggle v-model="porcentajeIva" mandatory color="primary" density="compact">
                <v-btn :value="0" size="small">0%</v-btn>
                <v-btn :value="12" size="small">12%</v-btn>
                <v-btn :value="15" size="small">15%</v-btn>
              </v-btn-toggle>
            </div>
            <div class="d-flex justify-space-between text-body-2 mb-2">
              <span>Monto IVA:</span><span>{{ formatearMoneda(iva) }}</span>
            </div>
            <v-divider class="mb-2" />
            <div class="d-flex justify-space-between text-h6 font-weight-bold mb-3" style="color:#1B5E20;">
              <span>TOTAL:</span><span>{{ formatearMoneda(total) }}</span>
            </div>
            <v-textarea
              v-model="observaciones"
              label="Observaciones"
              variant="outlined"
              density="compact"
              rounded="lg"
              rows="2"
              hide-details
              placeholder="NOTAS ADICIONALES..."
              @input="observaciones = filtroDescripcion($event.target.value, 300)"
            />
            <v-btn
              id="btn-confirmar-venta"
              color="primary"
              block
              size="large"
              rounded="lg"
              class="mt-3 font-weight-semibold"
              prepend-icon="mdi-receipt-text-check"
              :loading="procesando"
              :disabled="carrito.length === 0 || !selectedCliente"
              @click="confirmarVenta"
            >
              Confirmar Venta
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <ClientePickerModal
      v-model="clienteModal"
      @select="onClienteSelect"
      @consumidor-final="onConsumidorFinal"
      @crear-cliente="abrirCrearCliente"
    />
    <ClienteFormModal v-model="clienteFormModal" @saved="onClienteCreado" />
    <ProductoPickerModal v-model="productoModal" @select="onProductoSelect" />

    <VentaDetalleDialog
      v-model="detalleDialog"
      :venta="ventaCreada"
      success-message="¡Factura creada exitosamente!"
      :show-go-list="true"
      :pdf-loading="pdfLoading"
      @pdf="descargarPdfCreada"
      @go-list="irAFacturas"
    />

    <BaseConfirm
      v-model="confirmQuitarClienteDialog"
      title="Quitar cliente"
      :message="`¿Deseas quitar a «${selectedCliente?.label || 'el cliente seleccionado'}» de esta venta?`"
      type="warning"
      confirm-text="Quitar"
      @confirm="quitarCliente"
      @cancel="confirmQuitarClienteDialog = false"
    />

    <BaseConfirm
      v-model="confirmQuitarProductoDialog"
      title="Quitar producto"
      :message="productoQuitarMensaje"
      type="error"
      confirm-text="Quitar"
      @confirm="quitarProductoConfirmado"
      @cancel="confirmQuitarProductoDialog = false"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, onBeforeRouteLeave } from 'vue-router'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioVenta } from '@/services/servicioVenta.js'
import ClienteFormModal from '@/views/clientes/ClienteFormModal.vue'
import { formatearMoneda } from '@/utils/formateadores.js'
import { filtroDescripcion } from '@/utils/normalizacionEntrada.js'
import EntityAvatar from '@/components/common/EntityAvatar.vue'
import ClientePickerModal from '@/components/ventas/ClientePickerModal.vue'
import ProductoPickerModal from '@/components/ventas/ProductoPickerModal.vue'
import VentaDetalleDialog from '@/components/ventas/VentaDetalleDialog.vue'
import BaseConfirm from '@/components/common/BaseConfirm.vue'

const router = useRouter()
const almacenAplicacion = useAlmacenAplicacion()

const selectedCliente = ref(null)
const productoPendiente = ref(null)
const cantidadAgregar = ref(1)
const carrito = ref([])
const observaciones = ref('')
const procesando = ref(false)
const porcentajeIva = ref(12)

const clienteModal = ref(false)
const clienteFormModal = ref(false)
const productoModal = ref(false)
const detalleDialog = ref(false)
const ventaCreada = ref(null)
const pdfLoading = ref(false)
const confirmQuitarClienteDialog = ref(false)
const confirmQuitarProductoDialog = ref(false)
const indiceProductoQuitar = ref(null)

/** Tras guardar o salida intencional: no mostrar alerta de “venta en progreso” */
const omitirGuardSalida = ref(false)

const subtotal = computed(() => carrito.value.reduce((s, i) => s + i.precio * i.cantidad, 0))
const iva = computed(() => subtotal.value * (porcentajeIva.value / 100))
const total = computed(() => subtotal.value + iva.value)

const productoQuitarMensaje = computed(() => {
  const item = indiceProductoQuitar.value != null ? carrito.value[indiceProductoQuitar.value] : null
  if (!item) return '¿Deseas quitar este producto del detalle?'
  return `¿Deseas quitar «${item.nombre}» del detalle de la venta?`
})

const ventaEnProgreso = computed(() =>
  !omitirGuardSalida.value &&
  (carrito.value.length > 0 || !!selectedCliente.value || !!observaciones.value?.trim())
)

onBeforeRouteLeave((_to, _from, next) => {
  if (!ventaEnProgreso.value || procesando.value) {
    next()
    return
  }
  const salir = window.confirm(
    'Tienes una venta sin confirmar. ¿Deseas salir y perder los cambios?'
  )
  next(salir)
})

function onClienteSelect(c) {
  selectedCliente.value = c
}

function onConsumidorFinal() {
  selectedCliente.value = {
    id: null,
    nombre: 'Consumidor',
    apellido: 'Final',
    documento: '9999999999999',
    email: '',
    label: 'Consumidor Final',
    esConsumidorFinal: true
  }
  clienteModal.value = false
}

function abrirCrearCliente() {
  clienteModal.value = false
  clienteFormModal.value = true
}

function onClienteCreado(cliente) {
  clienteFormModal.value = false
  if (!cliente) return
  onClienteSelect({
    ...cliente,
    label: `${cliente.nombre || ''} ${cliente.apellido || ''}`.trim()
  })
}

function onProductoSelect(p) {
  productoPendiente.value = p
  cantidadAgregar.value = 1
}

function agregarProductoPendiente() {
  const p = productoPendiente.value
  if (!p) return
  let qty = parseInt(cantidadAgregar.value, 10)
  if (isNaN(qty) || qty < 1) qty = 1
  if (qty > p.stock) {
    almacenAplicacion.notificarAdvertencia(`Stock máximo: ${p.stock}`)
    qty = p.stock
  }
  const existe = carrito.value.find(i => i.productoId === p.id)
  if (existe) {
    const nueva = existe.cantidad + qty
    if (nueva > p.stock) {
      almacenAplicacion.notificarAdvertencia('Stock insuficiente para la cantidad total')
      return
    }
    existe.cantidad = nueva
  } else {
    carrito.value.push({
      productoId: p.id,
      nombre: p.nombre,
      precio: p.precio,
      stock: p.stock,
      cantidad: qty,
      descuento: 0
    })
  }
  productoPendiente.value = null
  cantidadAgregar.value = 1
}

function pedirQuitarCliente() {
  confirmQuitarClienteDialog.value = true
}

function quitarCliente() {
  selectedCliente.value = null
  confirmQuitarClienteDialog.value = false
}

function actualizarCantidad(index, valor) {
  const item = carrito.value[index]
  if (!item) return
  let qty = parseInt(valor, 10)
  if (isNaN(qty) || qty < 1) qty = 1
  if (item.stock != null && qty > item.stock) {
    almacenAplicacion.notificarAdvertencia(`Stock máximo disponible: ${item.stock}`)
    qty = item.stock
  }
  item.cantidad = qty
}

function pedirQuitarProducto(i) {
  indiceProductoQuitar.value = i
  confirmQuitarProductoDialog.value = true
}

function quitarProductoConfirmado() {
  if (indiceProductoQuitar.value != null) {
    carrito.value.splice(indiceProductoQuitar.value, 1)
  }
  indiceProductoQuitar.value = null
  confirmQuitarProductoDialog.value = false
}

function limpiarFormulario() {
  selectedCliente.value = null
  productoPendiente.value = null
  carrito.value = []
  observaciones.value = ''
  cantidadAgregar.value = 1
}

async function confirmarVenta() {
  if (!selectedCliente.value) {
    almacenAplicacion.notificarAdvertencia('Selecciona un cliente')
    return
  }
  if (carrito.value.length === 0) {
    almacenAplicacion.notificarAdvertencia('Agrega al menos un producto')
    return
  }

  procesando.value = true
  omitirGuardSalida.value = true

  try {
    for (const item of carrito.value) {
      if (item.stock != null && item.cantidad > item.stock) {
        almacenAplicacion.notificarError(`Stock insuficiente para "${item.nombre}". Disponible: ${item.stock}`)
        omitirGuardSalida.value = false
        procesando.value = false
        return
      }
    }

    const payload = {
      clienteId: selectedCliente.value.esConsumidorFinal ? null : selectedCliente.value.id,
      observaciones: observaciones.value?.trim() || null,
      detalles: carrito.value.map(i => ({
        productoId: i.productoId,
        cantidad: i.cantidad,
        precioUnitario: i.precio,
        descuento: 0
      })),
      porcentajeIVA: porcentajeIva.value
    }

    const ventaId = await servicioVenta.crear(payload)
    const id = typeof ventaId === 'number' ? ventaId : parseInt(ventaId, 10)

    limpiarFormulario()

    ventaCreada.value = await servicioVenta.obtenerPorId(id)
    detalleDialog.value = true
    almacenAplicacion.notificarExito('¡Venta registrada exitosamente!')
  } catch (err) {
    omitirGuardSalida.value = false
    almacenAplicacion.notificarError('Error al procesar la venta: ' + err.message)
  } finally {
    procesando.value = false
  }
}

async function descargarPdfCreada(venta) {
  pdfLoading.value = venta.ventaId || venta.id
  try {
    const id = venta.ventaId || venta.id
    let blob
    try {
      blob = await servicioVenta.obtenerPDFPorId(id)
    } catch {
      blob = await servicioVenta.obtenerPDF(venta.numeroFactura)
    }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Factura_${venta.numeroFactura}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  } catch (err) {
    almacenAplicacion.notificarError('Error PDF: ' + err.message)
  } finally {
    pdfLoading.value = false
  }
}

function irAFacturas() {
  omitirGuardSalida.value = true
  detalleDialog.value = false
  router.push('/ventas')
}

function irAtras() {
  router.push('/ventas')
}
</script>

<style scoped>
.qty-field {
  max-width: 88px;
  margin: 0 auto;
}
.qty-field :deep(input) {
  text-align: center;
}
</style>
