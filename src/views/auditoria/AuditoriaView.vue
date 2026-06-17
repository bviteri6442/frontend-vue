<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Auditoría</div>
        <div class="page-subtitle">Registro de acciones del sistema</div>
      </div>
    </div>
    <v-card rounded="xl" elevation="1">
      <BaseTable
        :headers="headers"
        :items="elementos"
        :loading="cargando"
        :searchable="false"
        empty-icon="mdi-history"
        no-data-text="No hay acciones registradas"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.tipoAccion="{ item }">
          <v-chip :color="accionColor(item.tipoAccion)" size="small" label variant="tonal" class="font-weight-medium">
            {{ item.tipoAccion }}
          </v-chip>
        </template>
        <template #item.fechaAccion="{ item }">
          <span class="text-caption">{{ formatearFecha(item.fechaAccion, true) }}</span>
        </template>
        <template #item.descripcion="{ item }">
          <span class="text-body-2 text-medium-emphasis">{{ item.descripcion || '—' }}</span>
        </template>
        <template #item.nombreUsuario="{ item }">
          <span>{{ item.nombreUsuario || item.usuarioId || '—' }}</span>
        </template>
      </BaseTable>
      <ServerTableFooter :page="pagina" :page-size="tamanoPagina" :total="total" @update:page="pagina = $event" />
    </v-card>
  </div>
</template>

<script setup>
import { servicioAuditoria } from '@/services/serviciosVarios.js'
import { useTablaServidor } from '@/composables/useTablaServidor.js'
import BaseTable from '@/components/common/BaseTable.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import { formatearFecha } from '@/utils/formateadores.js'

const { elementos, cargando, total, pagina, tamanoPagina } = useTablaServidor(
  (p) => servicioAuditoria.obtenerAccionesPagina(p),
  { tamanoPagina: 20 }
)

const headers = [
  { title: 'Fecha', key: 'fechaAccion', sortable: false, width: '160px' },
  { title: 'Acción', key: 'tipoAccion', sortable: false, width: '120px' },
  { title: 'Módulo', key: 'modulo', sortable: false, width: '120px' },
  { title: 'Usuario', key: 'nombreUsuario', sortable: false, width: '160px' },
  { title: 'Detalle', key: 'descripcion', sortable: false }
]

const accionColor = a => {
  const t = (a || '').toLowerCase()
  if (t.includes('crear') || t === 'create') return 'success'
  if (t.includes('editar') || t === 'update') return 'warning'
  if (t.includes('eliminar') || t === 'delete') return 'error'
  if (t.includes('login')) return 'info'
  return 'grey'
}
</script>
