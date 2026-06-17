<template>
  <div>
    <div class="page-header">
      <div>
        <div class="page-title">Elim. Facturas</div>
        <div class="page-subtitle">Historial de ventas anuladas</div>
      </div>
    </div>
    <v-card rounded="xl" elevation="1">
      <BaseTable
        :headers="headers"
        :items="elementos"
        :loading="cargando"
        :searchable="false"
        empty-icon="mdi-receipt-text-remove"
        no-data-text="No hay facturas eliminadas"
        :items-per-page="-1"
        hide-default-footer
      >
        <template #item.totalVenta="{ item }">
          <span class="font-weight-semibold" style="color:#C62828;">{{ formatearMoneda(item.totalVenta) }}</span>
        </template>
        <template #item.actions="{ item }">
          <v-btn
            icon="mdi-restore"
            variant="text"
            size="small"
            color="success"
            title="Reinsertar venta"
            :loading="reinsertando === (item.ventaId || item.id)"
            @click="reinsertar(item)"
          />
        </template>
      </BaseTable>
      <ServerTableFooter :page="pagina" :page-size="tamanoPagina" :total="total" @update:page="pagina = $event" />
    </v-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioVenta } from '@/services/servicioVenta.js'
import { useTablaServidor } from '@/composables/useTablaServidor.js'
import BaseTable from '@/components/common/BaseTable.vue'
import ServerTableFooter from '@/components/common/ServerTableFooter.vue'
import { formatearMoneda } from '@/utils/formateadores.js'

const almacenAplicacion = useAlmacenAplicacion()
const reinsertando = ref(null)

const { elementos, cargando, total, pagina, tamanoPagina, cargar } = useTablaServidor(
  (p) => servicioVenta.obtenerEliminadasPagina(p),
  { tamanoPagina: 10 }
)

const headers = [
  { title: 'Nº Factura', key: 'numeroFactura', sortable: false, width: '140px' },
  { title: 'Cliente', key: 'clienteNombre', sortable: false },
  { title: 'Total', key: 'totalVenta', sortable: false, width: '120px' },
  { title: 'Acciones', key: 'actions', sortable: false, width: '100px', align: 'center' }
]

async function reinsertar(venta) {
  const id = venta.ventaId || venta.id
  reinsertando.value = id
  try {
    await servicioVenta.reinsertar(id)
    almacenAplicacion.notificarExito(`Factura ${venta.numeroFactura} reinsertada`)
    await cargar()
  } catch (err) {
    almacenAplicacion.notificarError('Error al reinsertar: ' + err.message)
  } finally {
    reinsertando.value = null
  }
}
</script>
