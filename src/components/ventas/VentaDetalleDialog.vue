<template>
  <v-dialog :model-value="modelValue" max-width="700" rounded="xl" scrollable @update:model-value="$emit('update:modelValue', $event)">
    <v-card v-if="venta" rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-6 pb-4">
        <div>
          <div class="text-h6 font-weight-bold" style="color:#1B5E20;">
            Factura {{ venta.numeroFactura }}
          </div>
          <div class="text-caption text-medium-emphasis">
            {{ formatearFecha(venta.fechaVenta, true) }} — {{ venta.usuarioNombre }}
          </div>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="$emit('update:modelValue', false)" />
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-6">
        <v-alert type="success" variant="tonal" rounded="lg" density="compact" class="mb-4" icon="mdi-check-circle">
          {{ successMessage || 'Venta registrada correctamente' }}
        </v-alert>
        <v-alert type="info" variant="tonal" rounded="lg" density="compact" class="mb-4" icon="mdi-account">
          <strong>Cliente:</strong> {{ venta.clienteNombre }}
        </v-alert>
        <v-table density="compact" class="rounded-lg">
          <thead>
            <tr style="background:#1B5E20;">
              <th class="text-white">Producto</th>
              <th class="text-white text-right">Cant.</th>
              <th class="text-white text-right">P.Unit.</th>
              <th class="text-white text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in venta.detalles" :key="d.id || d.productoId">
              <td>{{ d.productoNombre }}</td>
              <td class="text-right">{{ d.cantidad }}</td>
              <td class="text-right">{{ formatearMoneda(d.precioUnitario) }}</td>
              <td class="text-right font-weight-semibold">{{ formatearMoneda(d.total) }}</td>
            </tr>
          </tbody>
        </v-table>
        <div class="mt-4 pa-3 rounded-lg" style="background:#E8F5E9;">
          <div class="d-flex justify-space-between">
            <span>Subtotal:</span>
            <span>{{ formatearMoneda(venta.subtotal) }}</span>
          </div>
          <div class="d-flex justify-space-between">
            <span>IVA ({{ venta.porcentajeIVA }}%):</span>
            <span>{{ formatearMoneda(venta.totalImpuesto) }}</span>
          </div>
          <v-divider class="my-2" />
          <div class="d-flex justify-space-between text-h6 font-weight-bold" style="color:#1B5E20;">
            <span>TOTAL:</span>
            <span>{{ formatearMoneda(venta.totalVenta) }}</span>
          </div>
        </div>
      </v-card-text>
      <v-card-actions class="pa-4 gap-2">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="$emit('update:modelValue', false)">Cerrar</v-btn>
        <v-btn
          v-if="showPdf"
          color="error"
          variant="tonal"
          rounded="lg"
          prepend-icon="mdi-file-pdf-box"
          :loading="pdfLoading"
          @click="$emit('pdf', venta)"
        >
          PDF
        </v-btn>
        <v-btn v-if="showGoList" color="primary" rounded="lg" @click="$emit('go-list')">
          Ir a facturas
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { formatearFecha, formatearMoneda } from '@/utils/formateadores.js'

defineProps({
  modelValue: Boolean,
  venta: { type: Object, default: null },
  successMessage: { type: String, default: '' },
  showPdf: { type: Boolean, default: true },
  showGoList: { type: Boolean, default: true },
  pdfLoading: { type: [Boolean, Number], default: false }
})

defineEmits(['update:modelValue', 'pdf', 'go-list'])
</script>
