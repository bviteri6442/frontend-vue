<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Dashboard</div>
        <div class="page-subtitle">Resumen del año {{ anioSeleccionado }} · {{ today }}</div>
      </div>
      <div class="d-flex align-center gap-2 flex-wrap">
        <v-select
          v-model="anioSeleccionado"
          :items="aniosDisponibles"
          label="Año"
          density="compact"
          variant="outlined"
          rounded="lg"
          hide-details
          style="min-width:110px;"
          :disabled="cargando"
          @update:model-value="cargarPorAnio"
        />
        <v-btn
          prepend-icon="mdi-refresh"
          variant="tonal"
          color="primary"
          rounded="lg"
          :loading="cargando"
          @click="cargarPorAnio"
        >
          Actualizar
        </v-btn>
      </div>
    </div>

    <v-row class="mb-6">
      <v-col cols="12" sm="6" xl="3">
        <BaseKpiCard
          :label="`Facturas (${anioSeleccionado})`"
          :value="kpis.facturasAnio"
          icon="mdi-receipt-text"
          color="#1B5E20"
          :loading="cargando"
          subtitle="Todas las del año"
        />
      </v-col>
      <v-col cols="12" sm="6" xl="3">
        <BaseKpiCard
          :label="`Completadas (${anioSeleccionado})`"
          :value="kpis.completadas"
          icon="mdi-check-circle"
          color="#2E7D32"
          :loading="cargando"
          subtitle="Estado completada"
        />
      </v-col>
      <v-col cols="12" sm="6" xl="3">
        <BaseKpiCard
          :label="`Eliminadas / Anuladas (${anioSeleccionado})`"
          :value="kpis.otrasEstados"
          icon="mdi-receipt-text-remove"
          color="#C62828"
          :loading="cargando"
          subtitle="Eliminada, anulada o cancelada"
        />
      </v-col>
      <v-col cols="12" sm="6" xl="3">
        <BaseKpiCard
          :label="`Total facturado (${anioSeleccionado})`"
          :value="kpis.totalFacturado"
          icon="mdi-currency-usd"
          color="#4CAF50"
          :loading="cargando"
          subtitle="Solo facturas completadas"
        />
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" lg="8">
        <v-card rounded="xl" elevation="1">
          <v-card-title class="d-flex align-center pa-5 pb-3">
            <v-icon icon="mdi-chart-bar" color="primary" class="mr-2" />
            <span style="color:#1B5E20; font-weight:700; font-size:16px;">Ventas por Mes ({{ anioSeleccionado }})</span>
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-5">
            <div v-if="cargando" class="d-flex justify-center align-center" style="height:200px;">
              <v-progress-circular indeterminate color="primary" />
            </div>
            <canvas v-else ref="chartCanvas" style="max-height: 250px;" />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" lg="4">
        <v-card rounded="xl" elevation="1" height="100%">
          <v-card-title class="d-flex align-center pa-5 pb-3">
            <v-icon icon="mdi-chart-donut" color="primary" class="mr-2" />
            <span style="color:#1B5E20; font-weight:700; font-size:16px;">Por Estado ({{ anioSeleccionado }})</span>
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-5">
            <div v-if="cargando" class="d-flex justify-center align-center" style="height:200px;">
              <v-progress-circular indeterminate color="primary" />
            </div>
            <canvas v-else ref="donutCanvas" style="max-height: 220px;" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-4">
      <v-col cols="12">
        <v-card rounded="xl" elevation="1">
          <v-card-title class="pa-5 pb-3">
            <v-icon icon="mdi-lightning-bolt" color="primary" class="mr-2" />
            <span style="color:#1B5E20; font-weight:700; font-size:16px;">Acciones Rápidas</span>
          </v-card-title>
          <v-divider />
          <v-card-text class="pa-5">
            <v-row dense>
              <v-col v-for="action in quickActions" :key="action.label" cols="6" sm="3">
                <v-btn :to="action.path" :color="action.color" variant="tonal" rounded="xl" block height="70" class="flex-column gap-1">
                  <v-icon :icon="action.icon" size="28" />
                  <span class="text-caption font-weight-medium">{{ action.label }}</span>
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, computed } from 'vue'
import { Chart, registerables } from 'chart.js'
import { servicioVenta } from '@/services/servicioVenta.js'
import BaseKpiCard from '@/components/common/BaseKpiCard.vue'
import { formatearMoneda } from '@/utils/formateadores.js'

Chart.register(...registerables)

const cargando = ref(true)
const chartCanvas = ref(null)
const donutCanvas = ref(null)
const today = new Date().toLocaleDateString('es-EC', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

const anioActual = new Date().getFullYear()
const anioSeleccionado = ref(anioActual)
const aniosDisponibles = [anioActual, anioActual - 1, anioActual - 2]

const kpis = ref({
  facturasAnio: 0,
  completadas: 0,
  otrasEstados: 0,
  totalFacturado: '—'
})
const ventasAnio = ref([])

const quickActions = [
  { label: 'Nueva Venta', path: '/ventas/nueva', icon: 'mdi-cart-plus', color: 'primary' },
  { label: 'Clientes', path: '/clientes', icon: 'mdi-account-group', color: 'secondary' },
  { label: 'Productos', path: '/productos', icon: 'mdi-package-variant-closed', color: 'success' },
  { label: 'Facturas', path: '/ventas', icon: 'mdi-receipt-text', color: 'info' }
]

let barChart = null
let donutChart = null

const rangoAnio = computed(() => ({
  fechaInicio: `${anioSeleccionado.value}-01-01T00:00:00`,
  fechaFin: `${anioSeleccionado.value}-12-31T23:59:59`
}))

onMounted(() => cargarPorAnio())

const ESTADOS_OTROS = new Set(['Eliminada', 'Anulada', 'Cancelada'])

function ventasDelAnioSeleccionado(ventas) {
  const anio = anioSeleccionado.value
  return ventas.filter(v => {
    if (!v.fechaVenta) return false
    return new Date(v.fechaVenta).getFullYear() === anio
  })
}

function actualizarKpis(ventas) {
  const delAnio = ventasDelAnioSeleccionado(ventas)
  const completadas = delAnio.filter(v => (v.estado || '').trim() === 'Completada')
  const otras = delAnio.filter(v => ESTADOS_OTROS.has((v.estado || '').trim()))
  const suma = completadas.reduce((s, v) => s + (Number(v.totalVenta) || 0), 0)

  kpis.value = {
    facturasAnio: delAnio.length,
    completadas: completadas.length,
    otrasEstados: otras.length,
    totalFacturado: formatearMoneda(suma)
  }
}

async function cargarPorAnio() {
  cargando.value = true
  barChart?.destroy()
  donutChart?.destroy()

  try {
    ventasAnio.value = await servicioVenta.obtenerTodos({
      fetchAll: true,
      ...rangoAnio.value,
      limit: 200,
      maxPages: 50
    })
    actualizarKpis(ventasAnio.value)
  } catch {
    ventasAnio.value = []
    kpis.value = {
      facturasAnio: 0,
      completadas: 0,
      otrasEstados: 0,
      totalFacturado: formatearMoneda(0)
    }
  } finally {
    cargando.value = false
    await nextTick()
    renderBarChart(ventasAnio.value)
    renderDonutChart(ventasAnio.value)
  }
}

function renderBarChart(ventas) {
  if (!chartCanvas.value) return
  const byMonth = Array(12).fill(0)
  ventasDelAnioSeleccionado(ventas).forEach(v => {
    if ((v.estado || '').trim() !== 'Completada') return
    const d = new Date(v.fechaVenta)
    byMonth[d.getMonth()] += Number(v.totalVenta) || 0
  })
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  barChart?.destroy()
  barChart = new Chart(chartCanvas.value, {
    type: 'bar',
    data: {
      labels: meses,
      datasets: [{ label: `Ventas ${anioSeleccionado.value} ($)`, data: byMonth, backgroundColor: '#2E7D32', borderRadius: 8 }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true, grid: { color: '#E8F5E9' } },
        x: { grid: { display: false } }
      }
    }
  })
}

const ESTADO_COLORES = {
  Completada: '#1B5E20',
  Eliminada: '#C62828',
  'Anulada / Cancelada': '#E65100',
  'Sin datos': '#E0E0E0'
}

function normalizarEstado(estado) {
  const e = (estado || '').trim()
  if (!e) return 'Sin estado'
  if (e === 'Completada') return 'Completada'
  if (e === 'Eliminada') return 'Eliminada'
  if (e === 'Anulada' || e === 'Cancelada') return 'Anulada / Cancelada'
  return e
}

function renderDonutChart(ventas) {
  if (!donutCanvas.value) return
  const grupos = {
    Completada: 0,
    Eliminada: 0,
    'Anulada / Cancelada': 0
  }
  ventasDelAnioSeleccionado(ventas).forEach(v => {
    const key = normalizarEstado(v.estado)
    if (key in grupos) grupos[key] += 1
    else if (key !== 'Sin estado') grupos[key] = (grupos[key] || 0) + 1
  })
  let labels = Object.keys(grupos).filter(k => grupos[k] > 0)
  let data = labels.map(k => grupos[k])
  let colors = labels.map(l => ESTADO_COLORES[l] || '#757575')

  if (labels.length === 0) {
    labels = ['Sin datos']
    data = [1]
    colors = [ESTADO_COLORES['Sin datos']]
  }

  donutChart?.destroy()
  donutChart = new Chart(donutCanvas.value, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{ data, backgroundColor: colors, borderWidth: 0 }]
    },
    options: { responsive: true, plugins: { legend: { position: 'bottom' } }, cutout: '65%' }
  })
}
</script>
