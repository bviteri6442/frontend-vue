<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Elim. Productos</div>
        <div class="page-subtitle">Productos desactivados — reactivar o eliminar permanentemente</div>
      </div>
    </div>

    <v-alert type="warning" variant="tonal" rounded="xl" class="mb-4" icon="mdi-information">
      Estos productos están desactivados. Puede reactivarlos o eliminarlos de forma permanente (irreversible).
    </v-alert>

    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="4">
        <v-card rounded="xl" elevation="1" class="pa-4 d-flex align-center gap-3">
          <v-avatar color="error" variant="tonal"><v-icon icon="mdi-package-variant-remove" /></v-avatar>
          <div>
            <div class="text-h5 font-weight-bold">{{ serverTotal }}</div>
            <div class="text-caption">Productos desactivados</div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card rounded="xl" elevation="1" class="mb-4 pa-4">
      <v-text-field
        v-model="searchTerm"
        label="Buscar"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        rounded="lg"
        hide-details
        clearable
        @update:model-value="onSearchChange"
      />
    </v-card>

    <v-card rounded="xl" elevation="1">
      <BaseTable
        :headers="headers"
        :items="items"
        :loading="cargando"
        :searchable="false"
        empty-icon="mdi-package-variant-remove"
        no-data-text="No hay productos desactivados"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.precio="{ item }">
          {{ formatearMoneda(item.precio) }}
        </template>
        <template #item.fechaActualizacion="{ item }">
          <span class="text-caption">{{ formatearFecha(item.fechaActualizacion, true) }}</span>
        </template>
        <template #item.actions="{ item }">
          <v-btn
            size="small"
            color="success"
            variant="tonal"
            rounded="lg"
            class="mr-1"
            :loading="accionId === item.id && accionTipo === 'activar'"
            @click="activar(item)"
          >
            Activar
          </v-btn>
          <v-btn
            size="small"
            color="error"
            variant="tonal"
            rounded="lg"
            :loading="accionId === item.id && accionTipo === 'eliminar'"
            @click="confirmarEliminar(item)"
          >
            Eliminar
          </v-btn>
        </template>
      </BaseTable>

      <ServerTableFooter
        :page="currentPage"
        :page-size="itemsPerPage"
        :total="serverTotal"
        @update:page="onPageChange"
      />
    </v-card>

    <BaseConfirm
      v-model="deleteDialog"
      title="Eliminar permanentemente"
      :message="`¿Eliminar de forma permanente el producto '${productoTarget?.nombre}'? Esta acción no se puede deshacer.`"
      type="error"
      confirm-text="Eliminar permanente"
      :loading="accionTipo === 'eliminar'"
      @confirm="eliminarPermanente"
      @cancel="deleteDialog = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioProducto } from '@/services/servicioProducto.js'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseConfirm from '@/components/common/BaseConfirm.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import { formatearFecha, formatearMoneda } from '@/utils/formateadores.js'

const almacenAplicacion = useAlmacenAplicacion()

const items = ref([])
const cargando = ref(false)
const searchTerm = ref('')
const currentPage = ref(1)
const serverTotal = ref(0)
const itemsPerPage = 10
const accionId = ref(null)
const accionTipo = ref('')
const deleteDialog = ref(false)
const productoTarget = ref(null)

let searchTimeout = null

function onPageChange(p) {
  currentPage.value = p
  loadItems()
}

const headers = [
  { title: 'ID', key: 'id', sortable: true, width: '70px' },
  { title: 'Producto', key: 'nombre', sortable: false },
  { title: 'Código', key: 'codigo', sortable: false, width: '120px' },
  { title: 'Stock', key: 'stock', sortable: false, width: '80px' },
  { title: 'Precio', key: 'precio', sortable: false, width: '100px' },
  { title: 'Desactivado', key: 'fechaActualizacion', sortable: true, width: '160px' },
  { title: 'Acciones', key: 'actions', sortable: false, width: '200px', align: 'center' }
]

onMounted(loadItems)

function onSearchChange() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    loadItems()
  }, 400)
}

async function loadItems() {
  cargando.value = true
  try {
    const { data, total } = await servicioProducto.obtenerPagina({
      page: currentPage.value,
      limit: itemsPerPage,
      search: searchTerm.value,
      activo: false
    })
    items.value = data
    serverTotal.value = total
  } catch (err) {
    almacenAplicacion.notificarError(err.message)
  } finally {
    cargando.value = false
  }
}

async function activar(producto) {
  accionId.value = producto.id
  accionTipo.value = 'activar'
  try {
    await servicioProducto.reactivar(producto.id)
    almacenAplicacion.notificarExito('Producto reactivado correctamente')
    await loadItems()
  } catch (err) {
    almacenAplicacion.notificarError('Error al activar: ' + err.message)
  } finally {
    accionId.value = null
    accionTipo.value = ''
  }
}

function confirmarEliminar(producto) {
  productoTarget.value = producto
  deleteDialog.value = true
}

async function eliminarPermanente() {
  const producto = productoTarget.value
  if (!producto) return

  accionId.value = producto.id
  accionTipo.value = 'eliminar'
  try {
    await servicioProducto.eliminar(producto.id)
    almacenAplicacion.notificarExito('Producto eliminado permanentemente')
    deleteDialog.value = false
    await loadItems()
  } catch (err) {
    almacenAplicacion.notificarError('Error al eliminar: ' + err.message)
  } finally {
    accionId.value = null
    accionTipo.value = ''
  }
}
</script>
