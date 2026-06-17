<template>
  <v-dialog
    :model-value="modelValue"
    max-width="760"
    scrollable
    rounded="xl"
    persistent
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-5">
        <span class="text-h6 font-weight-bold" style="color:#1B5E20;">
          <v-icon icon="mdi-package-variant-closed" class="mr-2" color="primary" />
          Seleccionar Producto
        </span>
        <v-btn icon="mdi-close" variant="text" size="small" @click="close" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-5">
        <v-text-field
          v-model="busqueda"
          label="Buscar"
          placeholder="Nombre o código..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          rounded="lg"
          hide-details
          clearable
          class="mb-3"
          @keyup.enter="buscar"
        />

        <div class="text-caption font-weight-medium mb-2 text-medium-emphasis">Filtrar por:</div>
        <v-chip-group v-model="searchType" mandatory class="mb-4">
          <v-chip v-for="f in filterTypes" :key="f.value" :value="f.value" filter variant="tonal" color="primary">
            {{ f.label }}
          </v-chip>
        </v-chip-group>

        <v-btn color="primary" variant="tonal" rounded="lg" block class="mb-4" :loading="cargando" @click="buscar">
          Buscar productos
        </v-btn>

        <v-list v-if="itemsFiltrados.length" class="rounded-lg border pa-1" style="max-height:340px; overflow-y:auto;">
          <v-list-item
            v-for="p in itemsFiltrados"
            :key="p.id"
            rounded="lg"
            class="mb-1 pick-item"
            :disabled="p.stock <= 0"
            @click="p.stock > 0 && seleccionar(p)"
          >
            <template #prepend>
              <EntityAvatar :src="p.imagenUrl" :name="p.nombre" :size="48" />
            </template>
            <v-list-item-title class="font-weight-medium">{{ p.nombre }}</v-list-item-title>
            <v-list-item-subtitle>
              Cód: {{ p.codigo || '—' }} · Stock: {{ p.stock }} · {{ formatearMoneda(p.precio) }}
            </v-list-item-subtitle>
            <template #append>
              <v-btn color="primary" size="small" variant="tonal" rounded="lg" :disabled="p.stock <= 0">
                Agregar
              </v-btn>
            </template>
          </v-list-item>
        </v-list>

        <v-alert v-else-if="busquedaRealizada" type="info" variant="tonal" rounded="lg" density="compact">
          Sin productos con stock o sin coincidencias.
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
import { servicioProducto } from '@/services/servicioProducto.js'
import EntityAvatar from '@/components/common/EntityAvatar.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import { formatearMoneda } from '@/utils/formateadores.js'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'select'])

const filterTypes = [
  { label: 'Todos', value: 'todos' },
  { label: 'Nombre', value: 'nombre' },
  { label: 'Código', value: 'codigo' }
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
  let lista = items.value.filter(p => (p.stock || 0) > 0)
  if (!term || searchType.value === 'todos') return lista

  return lista.filter(p => {
    if (searchType.value === 'nombre') return (p.nombre || '').toLowerCase().includes(term)
    if (searchType.value === 'codigo') return (p.codigo || '').toLowerCase().includes(term)
    return true
  })
})

watch(() => props.modelValue, open => {
  if (open) {
    busqueda.value = ''
    searchType.value = 'todos'
    pagina.value = 1
    buscar()
  }
})

async function buscar() {
  cargando.value = true
  busquedaRealizada.value = true
  try {
    const term = busqueda.value?.trim() || ''
    const params = {
      page: pagina.value,
      limit: tamanoPagina,
      soloCatalogo: true
    }
    if (term) {
      if (searchType.value === 'codigo') params.codigo = term
      else params.search = term
    }
    const { data, total: t } = await servicioProducto.obtenerPagina(params)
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

function seleccionar(p) {
  emit('select', p)
  close()
}

function close() {
  emit('update:modelValue', false)
}
</script>

<style scoped>
.pick-item { cursor: pointer; }
.pick-item:hover { background: #E8F5E9; }
.border { border: 1px solid #E8F5E9; }
</style>
