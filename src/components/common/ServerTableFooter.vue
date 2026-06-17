<template>
  <div class="server-table-footer pa-4">
    <div class="text-caption text-medium-emphasis text-center mb-3">
      {{ rangeLabel }}
    </div>

    <div v-if="totalPages > 1" class="pagination-main d-flex justify-center align-center flex-wrap gap-1">
      <v-btn
        icon="mdi-chevron-double-left"
        variant="text"
        size="small"
        :disabled="page <= 1"
        aria-label="Primera página"
        @click="goTo(1)"
      />
      <v-btn
        icon="mdi-chevron-left"
        variant="text"
        size="small"
        :disabled="page <= 1"
        aria-label="Página anterior"
        @click="goTo(page - 1)"
      />

      <template v-if="showFirst">
        <v-btn
          variant="text"
          size="small"
          class="page-btn"
          min-width="36"
          rounded="lg"
          @click="goTo(1)"
        >
          1
        </v-btn>
        <span v-if="ellipsisAfterFirst" class="page-ellipsis">…</span>
      </template>

      <v-btn
        v-for="p in visiblePages"
        :key="`v-${p}`"
        :variant="p === page ? 'flat' : 'text'"
        :color="p === page ? 'primary' : undefined"
        size="small"
        class="page-btn"
        min-width="36"
        rounded="lg"
        @click="goTo(p)"
      >
        {{ p }}
      </v-btn>

      <template v-if="showLast">
        <span v-if="ellipsisBeforeLast" class="page-ellipsis">…</span>
        <v-btn
          :variant="page === totalPages ? 'flat' : 'text'"
          :color="page === totalPages ? 'primary' : undefined"
          size="small"
          class="page-btn"
          min-width="36"
          rounded="lg"
          @click="goTo(totalPages)"
        >
          {{ totalPages }}
        </v-btn>
      </template>

      <v-btn
        icon="mdi-chevron-right"
        variant="text"
        size="small"
        :disabled="page >= totalPages"
        aria-label="Página siguiente"
        @click="goTo(page + 1)"
      />
      <v-btn
        icon="mdi-chevron-double-right"
        variant="text"
        size="small"
        :disabled="page >= totalPages"
        aria-label="Última página"
        @click="goTo(totalPages)"
      />
    </div>

    <div
      v-if="totalPages > 1"
      class="pagination-jumps d-flex justify-center align-center flex-wrap gap-2 mt-3"
    >
      <span class="text-caption text-medium-emphasis">Ir a página:</span>
      <v-btn
        v-for="j in jumpPages"
        :key="`j-${j}`"
        size="small"
        variant="tonal"
        color="primary"
        rounded="lg"
        :disabled="page === j"
        @click="goTo(j)"
      >
        {{ j }}
      </v-btn>
      <v-btn
        v-if="totalPages > 10 && page !== totalPages"
        size="small"
        variant="tonal"
        color="secondary"
        rounded="lg"
        @click="goTo(totalPages)"
      >
        Última ({{ totalPages }})
      </v-btn>

      <div class="goto-field d-flex align-center gap-1">
        <v-text-field
          v-model.number="gotoInput"
          type="number"
          density="compact"
          variant="outlined"
          rounded="lg"
          hide-details
          :min="1"
          :max="totalPages"
          placeholder="#"
          style="max-width:72px;"
          @keyup.enter="goToFromInput"
        />
        <v-btn size="small" color="primary" variant="flat" rounded="lg" @click="goToFromInput">
          Ir
        </v-btn>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  limitarPagina,
  obtenerPaginasVisibles,
  obtenerPaginasSalto,
  mostrarBotonPrimeraPagina,
  mostrarBotonUltimaPagina,
  mostrarPuntosDespuesPrimera,
  mostrarPuntosAntesUltima
} from '@/utils/ayudantesPaginacion.js'

const props = defineProps({
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 15 },
  total: { type: Number, default: 0 }
})

const emit = defineEmits(['update:page'])

const gotoInput = ref(null)

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const visiblePages = computed(() => obtenerPaginasVisibles(props.page, totalPages.value))
const jumpPages = computed(() => obtenerPaginasSalto(totalPages.value))

const showFirst = computed(() => mostrarBotonPrimeraPagina(props.page, totalPages.value))
const showLast = computed(() => mostrarBotonUltimaPagina(props.page, totalPages.value))
const ellipsisAfterFirst = computed(() => mostrarPuntosDespuesPrimera(props.page, totalPages.value))
const ellipsisBeforeLast = computed(() => mostrarPuntosAntesUltima(props.page, totalPages.value))

const rangeLabel = computed(() => {
  if (props.total === 0) return '0 registros'
  const start = (props.page - 1) * props.pageSize + 1
  const end = Math.min(props.page * props.pageSize, props.total)
  return `${start}–${end} de ${props.total.toLocaleString('es-EC')}`
})

watch(() => props.page, p => {
  gotoInput.value = p
}, { immediate: true })

function goTo(p) {
  const next = limitarPagina(p, totalPages.value)
  if (next !== props.page) emit('update:page', next)
}

function goToFromInput() {
  const n = parseInt(gotoInput.value, 10)
  if (!isNaN(n)) goTo(n)
}
</script>

<style scoped>
.server-table-footer {
  border-top: 1px solid #E8F5E9;
  background: linear-gradient(180deg, #fafdfa 0%, #fff 100%);
}

.pagination-main {
  max-width: 100%;
}

.page-btn {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.page-ellipsis {
  color: #9E9E9E;
  padding: 0 4px;
  user-select: none;
  line-height: 32px;
}

.pagination-jumps {
  padding-top: 4px;
  border-top: 1px dashed #E8F5E9;
}

.goto-field :deep(input) {
  text-align: center;
  font-weight: 600;
}
</style>
