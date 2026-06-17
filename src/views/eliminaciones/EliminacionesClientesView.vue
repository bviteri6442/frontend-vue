<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Elim. Clientes</div>
        <div class="page-subtitle">Clientes desactivados — reactivar o eliminar permanentemente</div>
      </div>
    </div>

    <v-alert type="warning" variant="tonal" rounded="xl" class="mb-4" icon="mdi-information">
      Estos clientes están desactivados. Puede reactivarlos o eliminarlos de forma permanente (irreversible).
    </v-alert>

    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="4">
        <v-card rounded="xl" elevation="1" class="pa-4 d-flex align-center gap-3">
          <v-avatar color="error" variant="tonal"><v-icon icon="mdi-account-off" /></v-avatar>
          <div>
            <div class="text-h5 font-weight-bold">{{ serverTotal }}</div>
            <div class="text-caption">Clientes desactivados</div>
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
        empty-icon="mdi-account-off"
        no-data-text="No hay clientes desactivados"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.nombreCompleto="{ item }">
          {{ [item.nombre, item.apellido].filter(Boolean).join(' ') || '—' }}
        </template>
        <template #item.fechaEliminacion="{ item }">
          <span class="text-caption">{{ formatearFecha(item.fechaEliminacion, true) }}</span>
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
      :message="`¿Eliminar de forma permanente a ${clienteTarget?.nombre} ${clienteTarget?.apellido}? Esta acción no se puede deshacer.`"
      type="error"
      confirm-text="Eliminar permanente"
      :loading="accionTipo === 'eliminar'"
      @confirm="eliminarPermanente"
      @cancel="deleteDialog = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioCliente } from '@/services/servicioCliente.js'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseConfirm from '@/components/common/BaseConfirm.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import { formatearFecha } from '@/utils/formateadores.js'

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
const clienteTarget = ref(null)

let searchTimeout = null

function onPageChange(p) {
  currentPage.value = p
  loadItems()
}

const headers = [
  { title: 'ID', key: 'id', sortable: true, width: '70px' },
  { title: 'Nombre', key: 'nombreCompleto', sortable: false },
  { title: 'Documento', key: 'documento', sortable: false },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Teléfono', key: 'telefono', sortable: false },
  { title: 'Eliminado', key: 'fechaEliminacion', sortable: true, width: '160px' },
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
    const { data, total } = await servicioCliente.obtenerPagina({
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

async function activar(cliente) {
  accionId.value = cliente.id
  accionTipo.value = 'activar'
  try {
    await servicioCliente.reactivar(cliente.id)
    almacenAplicacion.notificarExito('Cliente reactivado correctamente')
    await loadItems()
  } catch (err) {
    almacenAplicacion.notificarError('Error al activar: ' + err.message)
  } finally {
    accionId.value = null
    accionTipo.value = ''
  }
}

function confirmarEliminar(cliente) {
  clienteTarget.value = cliente
  deleteDialog.value = true
}

async function eliminarPermanente() {
  const cliente = clienteTarget.value
  if (!cliente) return

  accionId.value = cliente.id
  accionTipo.value = 'eliminar'
  try {
    await servicioCliente.eliminar(cliente.id)
    almacenAplicacion.notificarExito('Cliente eliminado permanentemente')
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
