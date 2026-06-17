<template>
  <v-dialog
    :model-value="modelValue"
    max-width="580"
    persistent
    rounded="xl"
    scrollable
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-6 pb-4">
        <div class="d-flex align-center gap-3">
          <v-avatar color="primary" size="40" rounded="lg">
            <v-icon :icon="isEdit ? 'mdi-package-variant' : 'mdi-package-variant-plus'" color="white" size="22" />
          </v-avatar>
          <span class="text-h6 font-weight-bold" style="color:#1B5E20;">
            {{ isEdit ? 'Editar Producto' : 'Nuevo Producto' }}
          </span>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="close" />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-6">
        <v-form ref="formRef" @submit.prevent="save">
          <v-row dense>
            <!-- Nombre -->
            <v-col cols="12" sm="8">
              <v-text-field
                id="prod-nombre"
                v-model="form.nombre"
                label="Nombre del Producto *"
                prepend-inner-icon="mdi-tag-outline"
                :rules="[r.requerido, r.min2, r.max100]"
                counter="100"
                maxlength="100"
                @input="form.nombre = filtroNombreProducto($event.target.value, 100)"
              />
            </v-col>

            <!-- Código -->
            <v-col cols="12" sm="4">
              <v-text-field
                id="prod-codigo"
                v-model="form.codigo"
                label="Código"
                prepend-inner-icon="mdi-barcode"
                hint="Opcional"
                maxlength="50"
                :readonly="isEdit"
                @input="form.codigo = filtroCodigo($event.target.value, 50)"
              />
            </v-col>

            <!-- Descripción -->
            <v-col cols="12">
              <v-textarea
                id="prod-descripcion"
                v-model="form.descripcion"
                label="Descripción"
                prepend-inner-icon="mdi-text"
                rows="2"
                hint="Opcional"
                maxlength="500"
                counter="500"
                @input="form.descripcion = filtroDescripcion($event.target.value, 500)"
              />
            </v-col>

            <!-- Precio venta -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="prod-precio"
                v-model.number="form.precio"
                label="Precio de Venta ($) *"
                type="number"
                prepend-inner-icon="mdi-currency-usd"
                :rules="[r.requerido, r.positivo]"
                min="0"
                step="0.01"
              />
            </v-col>

            <!-- Precio compra -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="prod-precio-compra"
                v-model.number="form.precioCompra"
                label="Precio de Compra ($)"
                type="number"
                prepend-inner-icon="mdi-currency-usd"
                :rules="[r.positivoOCero]"
                min="0"
                step="0.01"
                hint="Opcional"
              />
            </v-col>

            <!-- Stock -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="prod-stock"
                v-model.number="form.stock"
                label="Stock Actual *"
                type="number"
                prepend-inner-icon="mdi-warehouse"
                :rules="[r.requerido, r.enteroPositivo]"
                min="0"
              />
            </v-col>

            <!-- Stock mínimo -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="prod-stock-min"
                v-model.number="form.stockMinimo"
                label="Stock Mínimo"
                type="number"
                prepend-inner-icon="mdi-alert-outline"
                :rules="[r.enteroPositivoOCero]"
                min="0"
                hint="Alerta cuando el stock baje de este valor"
              />
            </v-col>

            <v-col cols="12">
              <ImageUploadField
                v-model="form.imagenUrl"
                label="Imagen del producto (opcional)"
                :fallback-name="form.nombre || 'PR'"
              />
            </v-col>
          </v-row>

          <!-- Margen de ganancia calculado -->
          <v-alert
            v-if="margen !== null"
            :type="margen >= 0 ? 'success' : 'warning'"
            variant="tonal"
            rounded="lg"
            density="compact"
            class="mt-2"
          >
            Margen de ganancia estimado:
            <strong>${{ margenAbsoluto.toFixed(2) }} ({{ margen.toFixed(1) }}%)</strong>
          </v-alert>

          <v-alert v-if="errorMsg" type="error" variant="tonal" rounded="lg" class="mt-3" closable @click:close="errorMsg = ''">
            {{ errorMsg }}
          </v-alert>
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4 gap-2">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="close">Cancelar</v-btn>
        <v-btn
          id="prod-save"
          color="primary"
          rounded="lg"
          :loading="saving"
          prepend-icon="mdi-content-save"
          class="font-weight-semibold"
          @click="save"
        >
          {{ isEdit ? 'Guardar Cambios' : 'Crear Producto' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useAlmacenAutenticacion } from '@/stores/almacenAutenticacion.js'
import { useAlmacenAplicacion }  from '@/stores/almacenAplicacion.js'
import { servicioProducto } from '@/services/servicioProducto.js'
import ImageUploadField from '@/components/common/ImageUploadField.vue'
import { filtroNombreProducto, filtroDescripcion, filtroCodigo } from '@/utils/reglasValidacion.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  producto:   { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])

const almacenAutenticacion = useAlmacenAutenticacion()
const almacenAplicacion = useAlmacenAplicacion()
const formRef   = ref(null)
const saving    = ref(false)
const errorMsg  = ref('')

const isEdit = computed(() => !!props.producto?.id)

const EMPTY = { nombre: '', codigo: '', descripcion: '', precio: 0, precioCompra: 0, stock: 0, stockMinimo: 5, imagenUrl: '' }
const form = reactive({ ...EMPTY })

// Margen de ganancia en tiempo real
const margenAbsoluto = computed(() => (form.precio || 0) - (form.precioCompra || 0))
const margen = computed(() => {
  if (!form.precio || !form.precioCompra) return null
  return (margenAbsoluto.value / form.precioCompra) * 100
})

watch(() => props.modelValue, open => {
  if (open) {
    errorMsg.value = ''
    Object.assign(form, props.producto ? {
      nombre:       props.producto.nombre       || '',
      codigo:       props.producto.codigo       || '',
      descripcion:  props.producto.descripcion  || '',
      precio:       props.producto.precio       || 0,
      precioCompra: props.producto.precioCompra || 0,
      stock:        props.producto.stock        || 0,
      stockMinimo:  props.producto.stockMinimo  || 5,
      imagenUrl:    props.producto.imagenUrl    || '',
    } : { ...EMPTY })
    formRef.value?.resetValidation()
  }
})

const r = {
  required:            v => (v !== null && v !== undefined && String(v).trim() !== '') || 'Campo requerido',
  min2:                v => String(v || '').length >= 2 || 'Mínimo 2 caracteres',
  max100:              v => String(v || '').length <= 100 || 'Máximo 100 caracteres',
  positivo:            v => (Number(v) > 0)  || 'Debe ser mayor a 0',
  positivoOCero:       v => (Number(v) >= 0) || 'Debe ser 0 o mayor',
  enteroPositivo:      v => (Number.isInteger(Number(v)) && Number(v) >= 0) || 'Número entero ≥ 0',
  enteroPositivoOCero: v => (Number.isInteger(Number(v)) && Number(v) >= 0) || 'Número entero ≥ 0',
}

async function save() {
  errorMsg.value = ''
  const { valid } = await formRef.value.validate()
  if (!valid) return

  saving.value = true
  try {
    const user = almacenAutenticacion.usuarioActual
    let payload;

    let productoId = props.producto?.id

    if (isEdit.value) {
      payload = {
        id:            props.producto.id,
        nombre:        form.nombre.trim().toUpperCase(),
        descripcion:   form.descripcion?.trim().toUpperCase() || null,
        precioVenta:   Number(form.precio),
        precioCompra:  Number(form.precioCompra),
        stock:         Number(form.stock),
        stockMinimo:   Number(form.stockMinimo),
        imagenUrl:     form.imagenUrl?.trim() || null,
        usuarioId:     user?.usuarioId ? String(user.usuarioId) : null,
        nombreUsuario: almacenAutenticacion.nombreCompletoUsuario || null
      }
      await servicioProducto.actualizar(props.producto.id, payload)
      productoId = props.producto.id
      almacenAplicacion.notificarExito('Producto actualizado correctamente')
    } else {
      payload = {
        nombre:        form.nombre.trim().toUpperCase(),
        codigo:        form.codigo?.trim().toUpperCase() || null,
        descripcion:   form.descripcion?.trim().toUpperCase() || null,
        precio:        Number(form.precio),
        precioCompra:  Number(form.precioCompra),
        stock:         Number(form.stock),
        stockMinimo:   Number(form.stockMinimo),
        imagenUrl:     form.imagenUrl?.trim() || null,
        usuarioId:     user?.usuarioId ? String(user.usuarioId) : null,
        nombreUsuario: almacenAutenticacion.nombreCompletoUsuario || null
      }
      const created = await servicioProducto.crear(payload)
      const msg = created?.message || ''
      const match = msg.match(/\d+/)
      productoId = match ? parseInt(match[0], 10) : created?.id
      almacenAplicacion.notificarExito('Producto creado correctamente')
    }

    if (form.imagenUrl?.trim() && productoId) {
      await servicioProducto.actualizarImagen(productoId, form.imagenUrl.trim())
    }
    emit('saved')
  } catch (err) {
    errorMsg.value = err.response?.data?.message || err.message || 'Error al guardar. Inténtalo nuevamente.'
  } finally {
    saving.value = false
  }
}

function close() { emit('update:modelValue', false) }
</script>
