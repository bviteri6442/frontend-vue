<template>
  <!--
    BaseStatusChip — Chip de estado Activo/Inactivo/Completada/etc.
    Uso:
      <BaseStatusChip :active="cliente.activo" />
      <BaseStatusChip status="Completada" />
  -->
  <v-chip
    :color="chipColor"
    :variant="variant"
    size="small"
    label
    class="font-weight-medium"
  >
    <v-icon start :icon="chipIcon" size="14" />
    {{ chipLabel }}
  </v-chip>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** Para estados booleanos Activo/Inactivo */
  active: { type: Boolean, default: null },
  /** Para estados de texto (ej: "Completada", "Anulada", etc.) */
  status: { type: String, default: null },
  /** Variante Vuetify del chip */
  variant: { type: String, default: 'tonal' }
})

const STATUS_MAP = {
  'completada':   { color: 'success', icon: 'mdi-check-circle',    label: 'Completada'   },
  'pendiente':    { color: 'warning', icon: 'mdi-clock-outline',    label: 'Pendiente'    },
  'anulada':      { color: 'error',   icon: 'mdi-cancel',           label: 'Anulada'      },
  'cancelada':    { color: 'error',   icon: 'mdi-close-circle',     label: 'Cancelada'    },
  'activo':       { color: 'success', icon: 'mdi-check-circle',     label: 'Activo'       },
  'inactivo':     { color: 'error',   icon: 'mdi-close-circle',     label: 'Inactivo'     },
  'administrador':{ color: 'primary', icon: 'mdi-shield-account',   label: 'Administrador'},
  'usuario':      { color: 'secondary',icon: 'mdi-account',         label: 'Usuario'      },
}

const chipColor = computed(() => {
  if (props.active !== null) return props.active ? 'success' : 'error'
  const key = props.status?.toLowerCase()
  return STATUS_MAP[key]?.color || 'grey'
})

const chipIcon = computed(() => {
  if (props.active !== null) return props.active ? 'mdi-check-circle' : 'mdi-close-circle'
  const key = props.status?.toLowerCase()
  return STATUS_MAP[key]?.icon || 'mdi-help-circle'
})

const chipLabel = computed(() => {
  if (props.active !== null) return props.active ? 'Activo' : 'Inactivo'
  const key = props.status?.toLowerCase()
  return STATUS_MAP[key]?.label || props.status || '—'
})
</script>
