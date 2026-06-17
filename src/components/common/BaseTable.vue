<template>
  <!--
    BaseTable — Tabla reutilizable con búsqueda, paginación y slots personalizables.
    Uso:
      <BaseTable :headers="headers" :items="elementos" search-label="Buscar cliente...">
        <template #item.actions="{ item }">...</template>
      </BaseTable>
  -->
  <div>
    <!-- Toolbar: búsqueda + slot de acciones externas -->
    <div class="d-flex align-center gap-3 mb-4 flex-wrap">
      <v-text-field
        v-if="searchable"
        v-model="search"
        :placeholder="searchLabel"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        rounded="lg"
        hide-details
        clearable
        style="max-width: 320px;"
      />
      <slot name="toolbar" />
    </div>

    <!-- Tabla Vuetify -->
    <v-data-table
      v-bind="$attrs"
      :headers="headers"
      :items="filteredItems"
      :loading="loading"
      :items-per-page="itemsPerPage"
      :hide-default-footer="hideDefaultFooter"
      :no-data-text="noDataText"
      :loading-text="loadingText"
      class="rounded-xl elevation-1 base-table"
      hover
    >
      <!-- Pasar todos los slots al componente padre -->
      <template v-for="(_, name) in $slots" #[name]="slotData">
        <slot :name="name" v-bind="slotData || {}" />
      </template>

      <!-- Loading skeleton -->
      <template #loading>
        <div class="pa-6">
          <v-skeleton-loader v-for="i in 5" :key="i" type="text" class="mb-3" />
        </div>
      </template>

      <!-- Estado vacío -->
      <template #no-data>
        <div class="text-center py-12">
          <v-icon :icon="emptyIcon" size="64" color="primary" style="opacity:0.3;" />
          <div class="text-body-1 text-medium-emphasis mt-3">{{ noDataText }}</div>
          <slot name="empty-action" />
        </div>
      </template>
    </v-data-table>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  /** Columnas de la tabla (formato Vuetify v-data-table) */
  headers: { type: Array, required: true },
  /** Datos a mostrar */
  items: { type: Array, default: () => [] },
  /** Muestra estado de carga */
  loading: { type: Boolean, default: false },
  /** Habilita barra de búsqueda */
  searchable: { type: Boolean, default: true },
  /** Placeholder del campo de búsqueda */
  searchLabel: { type: String, default: 'Buscar...' },
  /** Campos en los que buscar (si no se especifica, busca en todos los strings) */
  searchFields: { type: Array, default: () => [] },
  /** Items por página (-1 = todos, útil con paginación en servidor) */
  itemsPerPage: { type: Number, default: 10 },
  /** Oculta pie de paginación interna de Vuetify */
  hideDefaultFooter: { type: Boolean, default: false },
  /** Texto cuando no hay datos */
  noDataText: { type: String, default: 'No hay datos para mostrar' },
  /** Texto mientras carga */
  loadingText: { type: String, default: 'Cargando datos...' },
  /** Ícono en estado vacío */
  emptyIcon: { type: String, default: 'mdi-database-off-outline' }
})

const search = ref('')

const filteredItems = computed(() => {
  if (!search.value?.trim()) return props.items
  const term = search.value.toLowerCase().trim()

  return props.items.filter(item => {
    if (props.searchFields.length > 0) {
      return props.searchFields.some(field => {
        const val = item[field]
        return val != null && String(val).toLowerCase().includes(term)
      })
    }
    // Busca en todos los valores string del objeto
    return Object.values(item).some(val =>
      val != null && String(val).toLowerCase().includes(term)
    )
  })
})
</script>

<style>
.base-table .v-data-table__thead th {
  background-color: #1B5E20 !important;
  color: #ffffff !important;
  font-weight: 600 !important;
  font-size: 13px !important;
  white-space: nowrap;
  padding: 14px 16px !important;
}
.base-table .v-data-table__tr:nth-child(even) td {
  background-color: #F1F8E9;
}
.base-table .v-data-table__tr:hover td {
  background-color: #E8F5E9 !important;
}
</style>
