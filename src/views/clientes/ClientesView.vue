<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Clientes</div>
        <div class="page-subtitle">Gestión del registro de clientes</div>
      </div>
      <v-btn
        v-if="almacenAutenticacion.esAdministrador"
        id="btn-nuevo-cliente"
        color="primary"
        rounded="lg"
        prepend-icon="mdi-account-plus"
        class="font-weight-semibold"
        @click="abrirCrear"
      >
        Nuevo Cliente
      </v-btn>
    </div>

    <v-card rounded="xl" elevation="1" class="mb-4 pa-4">
      <v-text-field
        v-model="busqueda"
        label="Buscar por nombre, documento o email..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        rounded="lg"
        hide-details
        clearable
        @update:model-value="alEscribirBusqueda"
      />
    </v-card>

    <v-card rounded="xl" elevation="1">
      <BaseTable
        :headers="headers"
        :items="elementos"
        :loading="cargando"
        :searchable="false"
        empty-icon="mdi-account-off-outline"
        no-data-text="No hay clientes registrados"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.nombreCompleto="{ item }">
          <div class="d-flex align-center gap-3 py-1">
            <EntityAvatar :name="item.nombre" :second-name="item.apellido" :size="36" />
            <div>
              <div class="font-weight-medium" style="font-size:14px;">
                {{ item.nombre }} {{ item.apellido }}
              </div>
              <div class="text-caption text-medium-emphasis">{{ item.email }}</div>
            </div>
          </div>
        </template>

        <template #item.activo="{ item }">
          <BaseStatusChip :active="item.activo !== false" />
        </template>

        <template #item.fechaCreacion="{ item }">
          <span class="text-caption">{{ formatearFecha(item.fechaCreacion) }}</span>
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn
              v-if="almacenAutenticacion.esAdministrador"
              icon="mdi-pencil-outline"
              variant="text"
              size="small"
              color="primary"
              @click="abrirEditar(item)"
            />
            <v-btn
              v-if="almacenAutenticacion.esAdministrador"
              icon="mdi-delete-outline"
              variant="text"
              size="small"
              color="error"
              @click="confirmarEliminacion(item)"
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

    <ClienteFormModal v-model="formDialog" :cliente="selectedCliente" @saved="alGuardar" />

    <BaseConfirm
      v-model="deleteDialog"
      title="Eliminar Cliente"
      :message="`¿Deseas eliminar a ${clienteToDelete?.nombre} ${clienteToDelete?.apellido}?`"
      type="error"
      confirm-text="Eliminar"
      :loading="deleting"
      @confirm="ejecutarEliminacion"
      @cancel="deleteDialog = false"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAlmacenAutenticacion } from '@/stores/almacenAutenticacion.js'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioCliente } from '@/services/servicioCliente.js'
import { useTablaServidor } from '@/composables/useTablaServidor.js'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseStatusChip from '@/components/common/BaseStatusChip.vue'
import BaseConfirm from '@/components/common/BaseConfirm.vue'
import EntityAvatar from '@/components/common/EntityAvatar.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import ClienteFormModal from './ClienteFormModal.vue'
import { formatearFecha } from '@/utils/formateadores.js'

const almacenAutenticacion = useAlmacenAutenticacion()
const almacenAplicacion = useAlmacenAplicacion()

const {
  elementos, cargando, total, pagina, tamanoPagina, busqueda, cargar, alEscribirBusqueda
} = useTablaServidor(
  (p) => servicioCliente.obtenerPagina({ ...p, activo: true }),
  { tamanoPagina: 15 }
)

const formDialog = ref(false)
const selectedCliente = ref(null)
const deleteDialog = ref(false)
const clienteToDelete = ref(null)
const deleting = ref(false)

const headers = [
  { title: 'Cliente', key: 'nombreCompleto', sortable: false, minWidth: '220px' },
  { title: 'Documento', key: 'documento', sortable: false, width: '130px' },
  { title: 'Teléfono', key: 'telefono', sortable: false, width: '130px' },
  { title: 'Dirección', key: 'direccion', sortable: false },
  { title: 'Estado', key: 'activo', sortable: false, width: '100px' },
  { title: 'Registrado', key: 'fechaCreacion', sortable: false, width: '130px' },
  { title: 'Acciones', key: 'actions', sortable: false, width: '100px', align: 'center' }
]

/** Abre el modal para crear un registro nuevo. */
function abrirCrear() { selectedCliente.value = null; formDialog.value = true }
/** Abre el modal para editar un registro existente. */
function abrirEditar(c) { selectedCliente.value = { ...c }; formDialog.value = true }
/** Muestra el diálogo de confirmación de eliminación. */
function confirmarEliminacion(c) { clienteToDelete.value = c; deleteDialog.value = true }

/** Ejecuta la eliminación confirmada en el servidor. */
async function ejecutarEliminacion() {
  if (!clienteToDelete.value) return
  deleting.value = true
  try {
    await servicioCliente.eliminar(clienteToDelete.value.id)
    almacenAplicacion.notificarExito('Cliente eliminado correctamente')
    deleteDialog.value = false
    await cargar()
  } catch (err) {
    almacenAplicacion.notificarError('Error al eliminar: ' + err.message)
  } finally {
    deleting.value = false
  }
}

/** Recarga la tabla tras guardar un registro. */
function alGuardar() { formDialog.value = false; cargar() }
</script>
