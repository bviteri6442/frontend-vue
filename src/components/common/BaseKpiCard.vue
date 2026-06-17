<template>
  <!--
    BaseKpiCard — Card de métrica para el Dashboard
    Uso:
      <BaseKpiCard label="Clientes Activos" :value="312" icon="mdi-account-group" color="#1B5E20" />
  -->
  <v-card class="kpi-card pa-5" rounded="xl" elevation="1">
    <div class="d-flex align-center justify-space-between">
      <div class="kpi-content">
        <div class="text-caption font-weight-medium text-uppercase" style="color:#666; letter-spacing:0.5px; font-size:11px;">
          {{ label }}
        </div>
        <div class="text-h4 font-weight-bold mt-1" :style="`color: ${color}`">
          <v-skeleton-loader v-if="loading" type="text" width="80" />
          <span v-else>{{ displayValue }}</span>
        </div>
        <div v-if="subtitle" class="text-caption mt-1" style="color:#888;">{{ subtitle }}</div>
      </div>
      <v-avatar :color="color" size="56" rounded="xl" style="opacity:0.9;">
        <v-icon :icon="icon" size="28" color="white" />
      </v-avatar>
    </div>

    <!-- Trend (opcional) -->
    <div v-if="trend !== null" class="d-flex align-center gap-1 mt-3">
      <v-icon
        :icon="trend >= 0 ? 'mdi-trending-up' : 'mdi-trending-down'"
        :color="trend >= 0 ? 'success' : 'error'"
        size="18"
      />
      <span class="text-caption font-weight-medium" :class="trend >= 0 ? 'text-success' : 'text-error'">
        {{ Math.abs(trend) }}% vs mes anterior
      </span>
    </div>
  </v-card>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** Etiqueta descriptiva */
  label: { type: String, required: true },
  /** Valor principal */
  value: { type: [Number, String], default: '—' },
  /** Ícono MDI */
  icon: { type: String, default: 'mdi-chart-bar' },
  /** Color del ícono y valor */
  color: { type: String, default: '#1B5E20' },
  /** Texto secundario debajo del valor */
  subtitle: { type: String, default: null },
  /** Porcentaje de tendencia vs período anterior (null = ocultar) */
  trend: { type: Number, default: null },
  /** Muestra skeleton mientras carga */
  loading: { type: Boolean, default: false }
})

const displayValue = computed(() => {
  if (props.value === null || props.value === undefined) return '—'
  if (typeof props.value === 'number') {
    return props.value.toLocaleString('es-EC')
  }
  return props.value
})
</script>

<style scoped>
.kpi-card {
  border-left: 4px solid v-bind(color) !important;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  cursor: default;
}
.kpi-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(27, 94, 32, 0.15) !important;
}
</style>
