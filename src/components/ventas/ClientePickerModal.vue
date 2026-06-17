<template>
  <v-dialog
    :model-value="modelValue"
    max-width="720"
    scrollable
    rounded="xl"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-5">
        <span class="text-h6 font-weight-bold" style="color:#1B5E20;">
          <v-icon icon="mdi-account-search" class="mr-2" color="primary" />
          Seleccionar Cliente
        </span>
        <v-btn icon="mdi-close" variant="text" size="small" @click="close" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-5">
        <v-btn
          color="secondary"
          variant="tonal"
          rounded="lg"
          block
          class="mb-3"
          prepend-icon="mdi-account-outline"
          @click="elegirConsumidorFinal"
        >
          Consumidor final
        </v-btn>

        <v-text-field
          v-model="busqueda"
          label="Buscar"
          placeholder="Escribe y presiona buscar..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          rounded="lg"
          hide-details
          clearable
          class="mb-3"
          @keyup.enter="buscar"
        />

        <div class="text-caption font-weight-medium mb-2 text-medium-emphasis">Filtrar por campo:</div>
        <v-chip-group v-model="searchType" mandatory selected-class="text-primary" class="mb-4">
          <v-chip v-for="f in filterTypes" :key="f.value" :value="f.value" filter variant="tonal" color="primary">
            {{ f.label }}
          </v-chip>
        </v-chip-group>

        <v-btn color="primary" variant="tonal" rounded="lg" block class="mb-4" :loading="cargando" @click="buscar">
          Buscar clientes
        </v-btn>

        <v-progress-linear v-if="cargando" indeterminate color="primary" class="mb-2" />

        <v-list v-if="itemsFiltrados.length" class="rounded-lg border pa-1" style="max-height:320px; overflow-y:auto;">
          <v-list-item
            v-for="c in itemsFiltrados"
            :key="c.id"
            rounded="lg"
            class="mb-1 pick-item"
            @click="seleccionar(c)"
          >
            <template #prepend>
              <EntityAvatar :name="c.nombre" :second-name="c.apellido" :size="40" />
            </template>
            <v-list-item-title class="font-weight-medium">
              {{ c.nombre }} {{ c.apellido }}
            </v-list-item-title>
            <v-list-item-subtitle>
              {{ c.documento || '—' }} · {{ c.email || '—' }} · {{ c.telefono || '—' }}
            </v-list-item-subtitle>
            <template #append>
              <v-btn color="primary" size="small" variant="tonal" rounded="lg">Elegir</v-btn>
            </template>
          </v-list-item>
        </v-list>

        <div v-else-if="busquedaRealizada">
          <v-alert type="info" variant="tonal" rounded="lg" density="compact" class="mb-3">
            No hay clientes que coincidan con la búsqueda.
          </v-alert>
          <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            block
            prepend-icon="mdi-account-plus"
            @click="crearNuevoCliente"
          >
            Crear nuevo cliente
          </v-btn>
        </div>
        <v-alert v-else type="info" variant="tonal" rounded="lg" density="compact">
          Usa el buscador y los filtros para listar clientes activos.
        </v-alert>

        <ServerTableFooter
          class="mt-3"
          :page="pagina"
          :page-size="tamanoPagina"
          :total="total"
          @update:page="cambiarPagina"
        />
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { servicioCliente } from '@/services/servicioCliente.js'
import EntityAvatar from '@/components/common/EntityAvatar.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'select', 'consumidor-final', 'crear-cliente'])

const filterTypes = [
  { label: 'Todos', value: 'todos' },
  { label: 'Nombre', value: 'nombre' },
  { label: 'Documento', value: 'documento' },
  { label: 'Teléfono', value: 'telefono' },
  { label: 'Correo', value: 'correo' }
]

const busqueda = ref('')
const searchType = ref('todos')
const items = ref([])
const cargando = ref(false)
const pagina = ref(1)
const tamanoPagina = 8
const total = ref(0)
const busquedaRealizada = ref(false)

const itemsFiltrados = computed(() => {
  const term = busqueda.value?.trim().toLowerCase()
  if (!term || searchType.value === 'todos') return items.value

  return items.value.filter(c => {
    if (searchType.value === 'nombre') {
      return `${c.nombre} ${c.apellido}`.toLowerCase().includes(term)
    }
    if (searchType.value === 'documento') return (c.documento || '').toLowerCase().includes(term)
    if (searchType.value === 'telefono') return (c.telefono || '').includes(term.replace(/\D/g, ''))
    if (searchType.value === 'correo') return (c.email || '').toLowerCase().includes(term)
    return true
  })
})

watch(() => props.modelValue, open => {
  if (open) {
    busqueda.value = ''
    searchType.value = 'todos'
    pagina.value = 1
    items.value = []
    busquedaRealizada.value = false
    buscar()
  }
})

async function buscar() {
  cargando.value = true
  busquedaRealizada.value = true
  try {
    const { data, total: t } = await servicioCliente.obtenerPagina({
      page: pagina.value,
      limit: tamanoPagina,
      search: busqueda.value?.trim() || '',
      activo: true
    })
    items.value = data
    total.value = t
  } catch {
    items.value = []
    total.value = 0
  } finally {
    cargando.value = false
  }
}

function cambiarPagina(p) {
  pagina.value = p
  buscar()
}

function seleccionar(c) {
  emit('select', {
    ...c,
    label: `${c.nombre} ${c.apellido}`.trim()
  })
  close()
}

function elegirConsumidorFinal() {
  emit('consumidor-final')
  close()
}

function crearNuevoCliente() {
  emit('crear-cliente')
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.pick-item { cursor: pointer; border: 1px solid transparent; }
.pick-item:hover { background: #E8F5E9; border-color: #C8E6C9; }
.border { border: 1px solid #E8F5E9; }
</style>
