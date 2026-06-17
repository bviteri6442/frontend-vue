<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Facturas</div>
        <div class="page-subtitle">Historial de ventas y facturación</div>
      </div>
      <v-btn
        id="btn-nueva-venta"
        color="primary"
        rounded="lg"
        prepend-icon="mdi-cart-plus"
        class="font-weight-semibold"
        to="/ventas/nueva"
      >
        Nueva Venta
      </v-btn>
    </div>

    <v-card rounded="xl" elevation="1" class="mb-4 pa-4">
      <v-row dense align="center">
        <v-col cols="12" sm="4" md="2">
          <v-select
            v-model="searchType"
            label="Buscar por"
            :items="searchTypeItems"
            item-title="label"
            item-value="value"
            variant="outlined"
            density="compact"
            rounded="lg"
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="8" md="3">
          <v-text-field
            v-model="searchTerm"
            label="Búsqueda"
            placeholder="Número, cliente..."
            variant="outlined"
            density="compact"
            rounded="lg"
            hide-details
            clearable
            prepend-inner-icon="mdi-magnify"
          />
        </v-col>
        <v-col cols="12" sm="4" md="2">
          <v-text-field
            v-model="filtros.fechaInicio"
            label="Desde"
            type="date"
            variant="outlined"
            density="compact"
            rounded="lg"
            hide-details
            clearable
          />
        </v-col>
        <v-col cols="12" sm="4" md="2">
          <v-text-field
            v-model="filtros.fechaFin"
            label="Hasta"
            type="date"
            variant="outlined"
            density="compact"
            rounded="lg"
            hide-details
            clearable
          />
        </v-col>
        <v-col cols="12" sm="4" md="2">
          <v-select
            v-model="filtros.estado"
            label="Estado"
            :items="estadoItems"
            variant="outlined"
            density="compact"
            rounded="lg"
            hide-details
            clearable
          />
        </v-col>
        <v-col cols="12" md="1">
          <v-btn color="primary" variant="tonal" rounded="lg" block @click="cargarVentas">
            <v-icon icon="mdi-filter" />
          </v-btn>
        </v-col>
      </v-row>
      <v-alert
        v-if="filtros.fechaInicio && filtros.fechaFin && !fechasValidas"
        type="warning"
        variant="tonal"
        density="compact"
        class="mt-2"
        rounded="lg"
      >
        La fecha «Desde» no puede ser posterior a «Hasta».
      </v-alert>
    </v-card>

    <v-card rounded="xl" elevation="1">
      <BaseTable
        :headers="headers"
        :items="ventasFiltradas"
        :loading="cargando"
        :searchable="false"
        empty-icon="mdi-receipt-text-remove"
        no-data-text="No hay facturas registradas"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.numeroFactura="{ item }">
          <v-chip size="small" color="primary" variant="tonal" label class="font-weight-semibold">
            {{ item.numeroFactura }}
          </v-chip>
        </template>

        <template #item.fechaVenta="{ item }">
          <span class="text-caption">{{ formatearFecha(item.fechaVenta, true) }}</span>
        </template>

        <template #item.totalVenta="{ item }">
          <span class="font-weight-semibold" style="color:#1B5E20;">
            {{ formatearMoneda(item.totalVenta) }}
          </span>
        </template>

        <template #item.estado="{ item }">
          <BaseStatusChip :status="item.estado" />
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn
              icon="mdi-eye-outline"
              variant="text"
              size="small"
              color="primary"
              title="Ver detalle"
              @click="verDetalle(item)"
            />
            <v-btn
              v-if="puedeEditar(item)"
              icon="mdi-pencil-outline"
              variant="text"
              size="small"
              color="secondary"
              title="Editar cantidades"
              @click="abrirEditar(item)"
            />
            <v-btn
              icon="mdi-file-pdf-box"
              variant="text"
              size="small"
              color="error"
              title="Descargar PDF"
              :loading="pdfLoading === item.ventaId"
              @click="descargarPDF(item)"
            />
            <v-btn
              v-if="almacenAutenticacion.esAdministrador && item.estado !== 'Anulada' && item.estado !== 'Eliminada'"
              icon="mdi-delete-outline"
              variant="text"
              size="small"
              color="error"
              title="Anular venta"
              @click="anularVenta(item)"
            />
          </div>
        </template>
      </BaseTable>

      <ServerTableFooter
        :page="pagina"
        :page-size="tamanoPagina"
        :total="total"
        @update:page="pagina = $event"
      />
    </v-card>

    <!-- Detalle -->
    <v-dialog v-model="detalleDialog" max-width="700" rounded="xl" scrollable>
      <v-card v-if="selectedVenta" rounded="xl">
        <v-card-title class="d-flex align-center justify-space-between pa-6 pb-4">
          <div>
            <div class="text-h6 font-weight-bold" style="color:#1B5E20;">
              Factura {{ selectedVenta.numeroFactura }}
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ formatearFecha(selectedVenta.fechaVenta, true) }} — {{ selectedVenta.usuarioNombre }}
            </div>
          </div>
          <v-btn icon="mdi-close" variant="text" size="small" @click="detalleDialog = false" />
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-6">
          <v-alert type="info" variant="tonal" rounded="lg" density="compact" class="mb-4" icon="mdi-account">
            <strong>Cliente:</strong> {{ selectedVenta.clienteNombre }}
          </v-alert>
          <v-table density="compact" class="rounded-lg">
            <thead>
              <tr style="background:#1B5E20;">
                <th class="text-white">Producto</th>
                <th class="text-white text-right">Cant.</th>
                <th class="text-white text-right">P.Unit.</th>
                <th class="text-white text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in selectedVenta.detalles" :key="d.id || d.productoId">
                <td>{{ d.productoNombre }}</td>
                <td class="text-right">{{ d.cantidad }}</td>
                <td class="text-right">{{ formatearMoneda(d.precioUnitario) }}</td>
                <td class="text-right font-weight-semibold">{{ formatearMoneda(d.total) }}</td>
              </tr>
            </tbody>
          </v-table>
          <div class="mt-4 pa-3 rounded-lg" style="background:#E8F5E9;">
            <div class="d-flex justify-space-between">
              <span>Subtotal:</span>
              <span>{{ formatearMoneda(selectedVenta.subtotal) }}</span>
            </div>
            <div class="d-flex justify-space-between">
              <span>IVA ({{ selectedVenta.porcentajeIVA }}%):</span>
              <span>{{ formatearMoneda(selectedVenta.totalImpuesto) }}</span>
            </div>
            <v-divider class="my-2" />
            <div class="d-flex justify-space-between text-h6 font-weight-bold" style="color:#1B5E20;">
              <span>TOTAL:</span>
              <span>{{ formatearMoneda(selectedVenta.totalVenta) }}</span>
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0 gap-2">
          <v-spacer />
          <v-btn
            v-if="puedeEditar(selectedVenta)"
            variant="tonal"
            color="secondary"
            rounded="lg"
            prepend-icon="mdi-pencil"
            @click="detalleDialog = false; abrirEditar(selectedVenta)"
          >
            Editar cantidades
          </v-btn>
          <v-btn variant="text" rounded="lg" @click="detalleDialog = false">Cerrar</v-btn>
          <v-btn
            color="error"
            variant="tonal"
            rounded="lg"
            prepend-icon="mdi-file-pdf-box"
            :loading="pdfLoading === selectedVenta.ventaId"
            @click="descargarPDF(selectedVenta)"
          >
            PDF
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Editar cantidades -->
    <v-dialog v-model="editDialog" max-width="560" rounded="xl" scrollable>
      <v-card v-if="ventaEdit" rounded="xl">
        <v-card-title class="pa-5 font-weight-bold" style="color:#1B5E20;">
          Editar cantidades — {{ ventaEdit.numeroFactura }}
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <v-alert type="warning" variant="tonal" density="compact" rounded="lg" class="mb-4" icon="mdi-information">
            Solo puedes modificar cantidades. Precios y productos están bloqueados.
          </v-alert>
          <div
            v-for="(d, idx) in editDetalles"
            :key="d.id || d.productoId || idx"
            class="mb-3 pa-3 rounded-lg"
            style="background:#F5F5F5; border-left:4px solid #1B5E20;"
          >
            <div class="font-weight-semibold mb-2">{{ d.productoNombre }}</div>
            <v-row dense>
              <v-col cols="6">
                <v-text-field
                  v-model.number="d.cantidad"
                  label="Cantidad"
                  type="number"
                  min="1"
                  variant="outlined"
                  density="compact"
                  :rules="[reglasValidacion.cantidadMin1]"
                  hide-details="auto"
                />
              </v-col>
              <v-col cols="6">
                <v-text-field
                  :model-value="d.precioUnitario"
                  label="P. unitario"
                  disabled
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </v-col>
            </v-row>
          </div>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="editDialog = false">Cancelar</v-btn>
          <v-btn color="primary" rounded="lg" :loading="guardandoEdit" @click="guardarCantidades">
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <BaseConfirm
      v-model="anularDialog"
      title="Anular Venta"
      :message="`¿Anular factura ${ventaToAnular?.numeroFactura}? El stock de los productos será restaurado.`"
      type="warning"
      confirm-text="Anular"
      :loading="anulando"
      @confirm="doAnular"
      @cancel="anularDialog = false"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAlmacenAutenticacion } from '@/stores/almacenAutenticacion.js'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioVenta } from '@/services/servicioVenta.js'
import { useTablaServidor } from '@/composables/useTablaServidor.js'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseStatusChip from '@/components/common/BaseStatusChip.vue'
import BaseConfirm from '@/components/common/BaseConfirm.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import { formatearFecha, formatearMoneda } from '@/utils/formateadores.js'
import { reglasValidacion } from '@/utils/reglasValidacion.js'

const almacenAutenticacion = useAlmacenAutenticacion()
const almacenAplicacion = useAlmacenAplicacion()

const searchTerm = ref('')
const searchType = ref('todos')
const filtros = ref({ fechaInicio: '', fechaFin: '', estado: '' })

function buildVentaParams(p) {
  const params = { page: p.page, limit: p.limit }
  if (filtros.value.fechaInicio) params.fechaInicio = filtros.value.fechaInicio
  if (filtros.value.fechaFin) params.fechaFin = filtros.value.fechaFin
  if (filtros.value.estado && filtros.value.estado !== 'Todos') {
    params.estado = filtros.value.estado
  }
  if (searchTerm.value?.trim()) params.search = searchTerm.value.trim()
  return params
}

const {
  elementos, cargando, total, pagina, tamanoPagina,
  cargar: cargarVentasBase
} = useTablaServidor(
  (p) => servicioVenta.obtenerPagina(buildVentaParams(p)),
  { tamanoPagina: 15 }
)
const pdfLoading = ref(null)
const detalleDialog = ref(false)
const editDialog = ref(false)
const anularDialog = ref(false)
const anulando = ref(false)
const guardandoEdit = ref(false)
const selectedVenta = ref(null)
const ventaToAnular = ref(null)
const ventaEdit = ref(null)
const editDetalles = ref([])

const searchTypeItems = [
  { label: 'Todos', value: 'todos' },
  { label: 'Nº factura', value: 'numero' },
  { label: 'Cliente', value: 'cliente' }
]
const estadoItems = ['Todos', 'Completada', 'Pendiente', 'Anulada', 'Cancelada']

const fechasValidas = computed(() => {
  if (!filtros.value.fechaInicio || !filtros.value.fechaFin) return true
  return new Date(filtros.value.fechaInicio) <= new Date(filtros.value.fechaFin)
})

const ventasFiltradas = computed(() => {
  const lista = elementos.value.filter(v => v.estado !== 'Eliminada')
  const term = searchTerm.value?.trim().toLowerCase()
  if (!term) return lista

  return lista.filter(v => {
    if (searchType.value === 'numero') {
      return (v.numeroFactura || '').toLowerCase().includes(term)
    }
    if (searchType.value === 'cliente') {
      return (v.clienteNombre || '').toLowerCase().includes(term)
    }
    return (
      (v.numeroFactura || '').toLowerCase().includes(term) ||
      (v.clienteNombre || '').toLowerCase().includes(term) ||
      (v.usuarioNombre || '').toLowerCase().includes(term)
    )
  })
})

const headers = [
  { title: 'Nº Factura', key: 'numeroFactura', sortable: true, width: '130px' },
  { title: 'Fecha', key: 'fechaVenta', sortable: true, width: '160px' },
  { title: 'Cliente', key: 'clienteNombre', sortable: true },
  { title: 'Vendedor', key: 'usuarioNombre', sortable: true },
  { title: 'Total', key: 'totalVenta', sortable: true, width: '120px' },
  { title: 'Estado', key: 'estado', sortable: true, width: '130px' },
  { title: 'Acciones', key: 'actions', sortable: false, width: '160px', align: 'center' }
]

function puedeEditar(venta) {
  const e = venta?.estado
  return e !== 'Anulada' && e !== 'Eliminada' && e !== 'Cancelada'
}

/** Recarga la lista de ventas con los filtros actuales. */
async function cargarVentas() {
  if (!fechasValidas.value) {
    almacenAplicacion.notificarAdvertencia('Corrige el rango de fechas antes de filtrar')
    return
  }
  try {
    await cargarVentasBase()
  } catch (err) {
    almacenAplicacion.notificarError('Error al cargar facturas: ' + err.message)
  }
}

async function verDetalle(venta) {
  try {
    const id = venta.ventaId || venta.id
    selectedVenta.value = await servicioVenta.obtenerPorId(id)
    detalleDialog.value = true
  } catch (err) {
    almacenAplicacion.notificarError('Error al cargar detalle: ' + err.message)
  }
}

async function abrirEditar(venta) {
  try {
    const id = venta.ventaId || venta.id
    const full = await servicioVenta.obtenerPorId(id)
    if (!full?.detalles?.length) {
      almacenAplicacion.notificarAdvertencia('La factura no tiene líneas editables')
      return
    }
    ventaEdit.value = full
    editDetalles.value = full.detalles.map(d => ({
      ...d,
      cantidad: d.cantidad ?? 1
    }))
    editDialog.value = true
  } catch (err) {
    almacenAplicacion.notificarError('Error al cargar factura: ' + err.message)
  }
}

async function guardarCantidades() {
  const originales = ventaEdit.value.detalles
  const cambios = []

  editDetalles.value.forEach((d, idx) => {
    const orig = originales[idx]
    const nueva = parseInt(d.cantidad, 10)
    if (isNaN(nueva) || nueva < 1) return
    if (nueva !== (orig.cantidad ?? orig.quantity)) {
      cambios.push({
        detalleId: d.id || d.detalleId || orig.id,
        nuevaCantidad: nueva
      })
    }
  })

  if (cambios.length === 0) {
    almacenAplicacion.notificarInfo('No se realizaron cambios en las cantidades')
    return
  }

  guardandoEdit.value = true
  try {
    const id = ventaEdit.value.ventaId || ventaEdit.value.id
    await servicioVenta.actualizarCantidad(id, cambios)
    almacenAplicacion.notificarExito('Factura actualizada correctamente')
    editDialog.value = false
    await cargarVentas()
  } catch (err) {
    almacenAplicacion.notificarError('Error al actualizar: ' + err.message)
  } finally {
    guardandoEdit.value = false
  }
}

async function descargarPDF(venta) {
  const id = venta.ventaId || venta.id
  pdfLoading.value = id
  try {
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
    almacenAplicacion.notificarExito('PDF descargado')
  } catch (err) {
    almacenAplicacion.notificarError('Error al generar PDF: ' + err.message)
  } finally {
    pdfLoading.value = null
  }
}

function anularVenta(venta) {
  ventaToAnular.value = venta
  anularDialog.value = true
}

async function doAnular() {
  anulando.value = true
  try {
    const id = ventaToAnular.value.ventaId || ventaToAnular.value.id
    await servicioVenta.eliminarSuave(id)
    almacenAplicacion.notificarExito(`Factura ${ventaToAnular.value.numeroFactura} anulada`)
    anularDialog.value = false
    await cargarVentas()
  } catch (err) {
    almacenAplicacion.notificarError('Error al anular: ' + err.message)
  } finally {
    anulando.value = false
  }
}
</script>
