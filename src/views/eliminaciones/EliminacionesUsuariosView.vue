<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Elim. Usuarios</div>
        <div class="page-subtitle">Usuarios desactivados — reactivar o eliminar permanentemente</div>
      </div>
    </div>

    <v-alert type="warning" variant="tonal" rounded="xl" class="mb-4" icon="mdi-information">
      Estos usuarios están desactivados. Puede reactivarlos o eliminarlos de forma permanente (irreversible).
    </v-alert>

    <v-row class="mb-4" dense>
      <v-col cols="12" sm="6" md="4">
        <v-card rounded="xl" elevation="1" class="pa-4 d-flex align-center gap-3">
          <v-avatar color="error" variant="tonal"><v-icon icon="mdi-account-off" /></v-avatar>
          <div>
            <div class="text-h5 font-weight-bold">{{ serverTotal }}</div>
            <div class="text-caption">Usuarios desactivados</div>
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
        empty-icon="mdi-account-remove"
        no-data-text="No hay usuarios desactivados"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.nombreCompleto="{ item }">
          {{ [item.nombre, item.apellido].filter(Boolean).join(' ') || item.nombreUsuario || '—' }}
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
      :message="`¿Eliminar de forma permanente a ${usuarioTarget?.nombre} ${usuarioTarget?.apellido}? Esta acción no se puede deshacer.`"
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
import { servicioUsuario } from '@/services/servicioUsuario.js'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseConfirm from '@/components/common/BaseConfirm.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'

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
const usuarioTarget = ref(null)

let searchTimeout = null

function onPageChange(p) {
  currentPage.value = p
  loadItems()
}

const headers = [
  { title: 'ID', key: 'id', sortable: true, width: '70px' },
  { title: 'Nombre', key: 'nombreCompleto', sortable: false },
  { title: 'Usuario', key: 'nombreUsuario', sortable: false },
  { title: 'Email', key: 'email', sortable: true },
  { title: 'Rol', key: 'rolNombre', sortable: false, width: '120px' },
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
    const { data, total } = await servicioUsuario.obtenerPagina({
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

async function activar(usuario) {
  accionId.value = usuario.id
  accionTipo.value = 'activar'
  try {
    await servicioUsuario.reactivar(usuario.id)
    almacenAplicacion.notificarExito('Usuario reactivado correctamente')
    await loadItems()
  } catch (err) {
    almacenAplicacion.notificarError('Error al activar: ' + err.message)
  } finally {
    accionId.value = null
    accionTipo.value = ''
  }
}

function confirmarEliminar(usuario) {
  usuarioTarget.value = usuario
  deleteDialog.value = true
}

async function eliminarPermanente() {
  const usuario = usuarioTarget.value
  if (!usuario) return

  accionId.value = usuario.id
  accionTipo.value = 'eliminar'
  try {
    await servicioUsuario.eliminar(usuario.id)
    almacenAplicacion.notificarExito('Usuario eliminado permanentemente')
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
