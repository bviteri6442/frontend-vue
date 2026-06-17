<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Productos</div>
        <div class="page-subtitle">Inventario y gestión de productos</div>
      </div>
      <v-btn
        v-if="almacenAutenticacion.esAdministrador"
        id="btn-nuevo-producto"
        color="primary"
        rounded="lg"
        prepend-icon="mdi-package-variant-plus"
        class="font-weight-semibold"
        @click="abrirCrear"
      >
        Nuevo Producto
      </v-btn>
    </div>

    <v-alert
      v-if="stockBajoCount > 0"
      type="warning"
      variant="tonal"
      rounded="xl"
      class="mb-4"
      icon="mdi-alert"
    >
      <strong>{{ stockBajoCount }} productos</strong> en esta página con stock bajo el mínimo
    </v-alert>

    <v-card rounded="xl" elevation="1" class="mb-4 pa-4">
      <v-text-field
        v-model="busqueda"
        label="Buscar por nombre o código..."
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
        empty-icon="mdi-package-variant-remove"
        no-data-text="No hay productos registrados"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.imagen="{ item }">
          <EntityAvatar
            :src="item.imagenUrl"
            :name="item.nombre"
            :size="44"
          />
        </template>

        <template #item.nombre="{ item }">
          <div class="py-1">
            <div class="font-weight-medium" style="font-size:14px;">{{ item.nombre }}</div>
            <v-chip size="x-small" label color="#1B5E20" class="mt-1">
              {{ item.codigo || 'Sin código' }}
            </v-chip>
          </div>
        </template>

        <template #item.precio="{ item }">
          <span class="font-weight-semibold" style="color:#1B5E20;">
            {{ formatearMoneda(item.precio) }}
          </span>
        </template>

        <template #item.precioCompra="{ item }">
          <span class="text-medium-emphasis">{{ formatearMoneda(item.precioCompra) }}</span>
        </template>

        <template #item.stock="{ item }">
          <v-chip
            :color="item.stock <= (item.stockMinimo || 0) ? 'error' : item.stock <= (item.stockMinimo || 0) * 2 ? 'warning' : 'success'"
            size="small"
            label
            variant="tonal"
          >
            {{ item.stock }}
          </v-chip>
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

    <ProductoFormModal
      v-model="formDialog"
      :producto="selectedProducto"
      @saved="alGuardar"
    />

    <BaseConfirm
      v-model="deleteDialog"
      title="Eliminar Producto"
      :message="`¿Deseas eliminar '${productoToDelete?.nombre}'?`"
      type="error"
      confirm-text="Eliminar"
      :loading="deleting"
      @confirm="ejecutarEliminacion"
      @cancel="deleteDialog = false"
    />

    <v-dialog v-model="motivoDialog" max-width="420" rounded="xl">
      <v-card rounded="xl">
        <v-card-title class="pa-5 pb-3" style="color:#C62828; font-weight:700;">
          <v-icon icon="mdi-alert" color="error" class="mr-2" />
          Motivo de Eliminación
        </v-card-title>
        <v-divider />
        <v-card-text class="pa-5">
          <v-textarea
            v-model="motivoEliminacion"
            label="Motivo *"
            variant="outlined"
            rounded="lg"
            rows="3"
            :rules="[v => !!v?.trim() || 'El motivo es obligatorio']"
          />
        </v-card-text>
        <v-card-actions class="pa-4 pt-0 gap-2">
          <v-spacer />
          <v-btn variant="text" rounded="lg" @click="motivoDialog = false">Cancelar</v-btn>
          <v-btn color="error" rounded="lg" :loading="deleting" @click="ejecutarEliminacionConMotivo">
            Eliminar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAlmacenAutenticacion } from '@/stores/almacenAutenticacion.js'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioProducto } from '@/services/servicioProducto.js'
import { useTablaServidor } from '@/composables/useTablaServidor.js'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseConfirm from '@/components/common/BaseConfirm.vue'
import EntityAvatar from '@/components/common/EntityAvatar.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import ProductoFormModal from './ProductoFormModal.vue'
import { formatearMoneda } from '@/utils/formateadores.js'

const almacenAutenticacion = useAlmacenAutenticacion()
const almacenAplicacion = useAlmacenAplicacion()

const {
  elementos, cargando, total, pagina, tamanoPagina, busqueda, cargar, alEscribirBusqueda
} = useTablaServidor(
  (p) => servicioProducto.obtenerPagina(p),
  { tamanoPagina: 15 }
)

const formDialog = ref(false)
const selectedProducto = ref(null)
const deleteDialog = ref(false)
const motivoDialog = ref(false)
const productoToDelete = ref(null)
const motivoEliminacion = ref('')
const deleting = ref(false)

const stockBajoCount = computed(() =>
  elementos.value.filter(p => p.stock <= (p.stockMinimo || 0)).length
)

const headers = [
  { title: '', key: 'imagen', sortable: false, width: '64px' },
  { title: 'Producto', key: 'nombre', sortable: false, minWidth: '200px' },
  { title: 'Descripción', key: 'descripcion', sortable: false },
  { title: 'P. Venta', key: 'precio', sortable: false, width: '110px' },
  { title: 'P. Compra', key: 'precioCompra', sortable: false, width: '110px' },
  { title: 'Stock', key: 'stock', sortable: false, width: '90px', align: 'center' },
  { title: 'Stock Mín.', key: 'stockMinimo', sortable: false, width: '100px', align: 'center' },
  { title: 'Acciones', key: 'actions', sortable: false, width: '100px', align: 'center' }
]

/** Abre el modal para crear un registro nuevo. */
function abrirCrear() { selectedProducto.value = null; formDialog.value = true }
/** Abre el modal para editar un registro existente. */
function abrirEditar(p) { selectedProducto.value = { ...p }; formDialog.value = true }

/** Muestra el diálogo de confirmación de eliminación. */
function confirmarEliminacion(p) {
  productoToDelete.value = p
  motivoEliminacion.value = ''
  motivoDialog.value = true
}

/** Ejecuta la eliminación confirmada en el servidor. */
async function ejecutarEliminacionConMotivo() {
  if (!motivoEliminacion.value?.trim()) {
    almacenAplicacion.notificarAdvertencia('El motivo de eliminación es obligatorio')
    return
  }
  deleting.value = true
  try {
    await servicioProducto.eliminar(productoToDelete.value.id, motivoEliminacion.value)
    almacenAplicacion.notificarExito(`Producto '${productoToDelete.value.nombre}' eliminado`)
    motivoDialog.value = false
    await cargar()
  } catch (err) {
    almacenAplicacion.notificarError('Error al eliminar: ' + err.message)
  } finally {
    deleting.value = false
  }
}

/** Ejecuta la eliminación confirmada en el servidor. */
async function ejecutarEliminacion() {}

/** Recarga la tabla tras guardar un registro. */
function alGuardar() { formDialog.value = false; cargar() }
</script>
