<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Usuarios</div>
        <div class="page-subtitle">Gestión de cuentas del sistema</div>
      </div>
      <v-btn id="btn-nuevo-usuario" color="primary" rounded="lg" prepend-icon="mdi-account-plus" class="font-weight-semibold" @click="abrirCrear">
        Nuevo Usuario
      </v-btn>
    </div>

    <v-card rounded="xl" elevation="1" class="mb-4 pa-4">
      <v-text-field
        v-model="busqueda"
        label="Buscar usuario..."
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
        no-data-text="No hay usuarios registrados"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.nombreCompleto="{ item }">
          <div class="d-flex align-center gap-3 py-1">
            <EntityAvatar
              :src="item.imagenUrl"
              :name="item.nombre"
              :second-name="item.apellido"
              :size="34"
            />
            <div>
              <div class="font-weight-medium" style="font-size:13px;">{{ item.nombre }} {{ item.apellido }}</div>
              <div class="text-caption text-medium-emphasis">@{{ item.nombreUsuario }}</div>
            </div>
          </div>
        </template>
        <template #item.rolNombre="{ item }">
          <BaseStatusChip :status="item.rolNombre || 'Usuario'" />
        </template>
        <template #item.activo="{ item }">
          <BaseStatusChip :active="item.activo !== false" />
        </template>
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon="mdi-pencil-outline" variant="text" size="small" color="primary" @click="abrirEditar(item)" />
            <v-btn v-if="item.fechaBloqueo" icon="mdi-lock-open-outline" variant="text" size="small" color="warning" title="Desbloquear" @click="desbloquear(item)" />
            <v-btn v-if="!esUsuarioActual(item)" icon="mdi-delete-outline" variant="text" size="small" color="error" @click="confirmarEliminacion(item)" />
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

    <UsuarioFormModal v-model="formDialog" :usuario="selectedUsuario" @saved="alGuardar" />
    <BaseConfirm v-model="deleteDialog" title="Eliminar Usuario" :message="`¿Eliminar al usuario ${userToDelete?.nombreUsuario}?`" type="error" confirm-text="Eliminar" :loading="deleting" @confirm="ejecutarEliminacion" @cancel="deleteDialog = false" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAlmacenAutenticacion } from '@/stores/almacenAutenticacion.js'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioUsuario } from '@/services/servicioUsuario.js'
import { useTablaServidor } from '@/composables/useTablaServidor.js'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseStatusChip from '@/components/common/BaseStatusChip.vue'
import BaseConfirm from '@/components/common/BaseConfirm.vue'
import EntityAvatar from '@/components/common/EntityAvatar.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import UsuarioFormModal from './UsuarioFormModal.vue'

const almacenAplicacion = useAlmacenAplicacion()
const almacenAutenticacion = useAlmacenAutenticacion()

const {
  elementos, cargando, total, pagina, tamanoPagina, busqueda, cargar, alEscribirBusqueda
} = useTablaServidor((p) => servicioUsuario.obtenerPagina(p), { tamanoPagina: 10 })

const formDialog = ref(false)
const selectedUsuario = ref(null)
const deleteDialog = ref(false)
const userToDelete = ref(null)
const deleting = ref(false)

const headers = [
  { title: 'Usuario', key: 'nombreCompleto', sortable: false, minWidth: '200px' },
  { title: 'Email', key: 'correo', sortable: false },
  { title: 'Cédula', key: 'cedula', sortable: false, width: '130px' },
  { title: 'Rol', key: 'rolNombre', sortable: false, width: '150px' },
  { title: 'Estado', key: 'activo', sortable: false, width: '100px' },
  { title: 'Acciones', key: 'actions', sortable: false, width: '120px', align: 'center' }
]

function esUsuarioActual(u) {
  return u?.id === almacenAutenticacion.idUsuario
}

/** Abre el modal para crear un registro nuevo. */
function abrirCrear() { selectedUsuario.value = null; formDialog.value = true }
/** Abre el modal para editar un registro existente. */
function abrirEditar(u) { selectedUsuario.value = { ...u }; formDialog.value = true }
/** Muestra el diálogo de confirmación de eliminación. */
function confirmarEliminacion(u) {
  if (esUsuarioActual(u)) {
    almacenAplicacion.notificarAdvertencia('No puedes eliminar tu propio usuario mientras estás conectado')
    return
  }
  userToDelete.value = u
  deleteDialog.value = true
}

async function desbloquear(u) {
  try { await servicioUsuario.desbloquear(u.id); almacenAplicacion.notificarExito('Usuario desbloqueado'); await cargar() }
  catch (err) { almacenAplicacion.notificarError(err.message) }
}

/** Ejecuta la eliminación confirmada en el servidor. */
async function ejecutarEliminacion() {
  deleting.value = true
  try {
    await servicioUsuario.eliminar(userToDelete.value.id, 'Eliminado desde panel de administración')
    almacenAplicacion.notificarExito('Usuario eliminado')
    deleteDialog.value = false
    await cargar()
  } catch (err) { almacenAplicacion.notificarError(err.message) }
  finally { deleting.value = false }
}

/** Recarga la tabla tras guardar un registro. */
function alGuardar() { formDialog.value = false; cargar() }
</script>
