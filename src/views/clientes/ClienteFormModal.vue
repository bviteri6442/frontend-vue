<template>
  <v-dialog
    :model-value="modelValue"
    max-width="600"
    persistent
    rounded="xl"
    scrollable
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="xl">
      <!-- Header -->
      <v-card-title class="d-flex align-center justify-space-between pa-6 pb-4">
        <div class="d-flex align-center gap-3">
          <v-avatar color="primary" size="40" rounded="lg">
            <v-icon :icon="isEdit ? 'mdi-account-edit' : 'mdi-account-plus'" color="white" size="22" />
          </v-avatar>
          <span class="text-h6 font-weight-bold" style="color:#1B5E20;">
            {{ isEdit ? 'Editar Cliente' : 'Nuevo Cliente' }}
          </span>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="close" />
      </v-card-title>

      <v-divider />

      <!-- Form -->
      <v-card-text class="pa-6">
        <v-form ref="formRef" @submit.prevent="save">
          <v-row dense>
            <!-- Nombre -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="cli-nombre"
                v-model="form.nombre"
                label="Nombre *"
                prepend-inner-icon="mdi-badge-account-outline"
                :rules="[r.requerido, r.soloLetras, r.min2, r.max50]"
                counter="50"
                maxlength="50"
                @input="form.nombre = filtroLetras($event.target.value, 50)"
              />
            </v-col>

            <!-- Apellido -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="cli-apellido"
                v-model="form.apellido"
                label="Apellido *"
                prepend-inner-icon="mdi-badge-account-outline"
                :rules="[r.requerido, r.soloLetras, r.min2, r.max50]"
                counter="50"
                maxlength="50"
                @input="form.apellido = filtroLetras($event.target.value, 50)"
              />
            </v-col>

            <!-- Documento (Cédula) -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="cli-documento"
                v-model="form.documento"
                label="Documento / Cédula *"
                prepend-inner-icon="mdi-card-account-details-outline"
                :rules="[r.requerido, r.soloNumeros, r.cedulaODoc]"
                maxlength="13"
                hint="Cédula ecuatoriana (10 dígitos) o RUC (13 dígitos)"
                :loading="checkingDoc"
                @input="form.documento = filtroNumeros($event.target.value, 13)"
              />
            </v-col>

            <!-- Email -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="cli-email"
                v-model="form.email"
                label="Email *"
                type="email"
                prepend-inner-icon="mdi-email-outline"
                :rules="[r.requerido, r.correo]"
                :error-messages="emailError"
                :loading="checkingEmail"
                @blur="verificarCorreoUnico"
                @input="form.email = filtroEmail($event.target.value, 120)"
              />
            </v-col>

            <!-- Teléfono -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="cli-telefono"
                v-model="form.telefono"
                label="Teléfono"
                prepend-inner-icon="mdi-phone-outline"
                :rules="[r.soloNumerosOpcional, r.telefono]"
                maxlength="15"
                hint="Opcional — solo números"
                @input="form.telefono = filtroNumeros($event.target.value, 15)"
              />
            </v-col>

            <!-- Dirección -->
            <v-col cols="12" sm="6">
              <v-text-field
                id="cli-direccion"
                v-model="form.direccion"
                label="Dirección"
                prepend-inner-icon="mdi-map-marker-outline"
                hint="Opcional"
                maxlength="200"
                counter="200"
                @input="form.direccion = filtroDescripcion($event.target.value, 200)"
              />
            </v-col>
          </v-row>

          <!-- Alert de error global -->
          <v-alert
            v-if="errorMsg"
            type="error"
            variant="tonal"
            rounded="lg"
            class="mt-3"
            closable
            @click:close="errorMsg = ''"
          >
            {{ errorMsg }}
          </v-alert>
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4 gap-2">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="close">Cancelar</v-btn>
        <v-btn
          id="cli-save"
          color="primary"
          rounded="lg"
          :loading="saving"
          prepend-icon="mdi-content-save"
          class="font-weight-semibold"
          @click="save"
        >
          {{ isEdit ? 'Guardar Cambios' : 'Crear Cliente' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import { servicioCliente } from '@/services/servicioCliente.js'
import { reglasValidacion as r, filtroLetras, filtroNumeros, filtroEmail, filtroDescripcion } from '@/utils/reglasValidacion.js'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  /** Null = crear, objeto = editar */
  cliente: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])

const almacenAplicacion = useAlmacenAplicacion()
const formRef  = ref(null)
const saving         = ref(false)
const checkingEmail  = ref(false)
const checkingDoc    = ref(false)
const emailError     = ref('')
const errorMsg       = ref('')

const isEdit = computed(() => !!props.cliente?.id)

// ── Formulario ───────────────────────────────────────────────────────────────
const EMPTY_FORM = { nombre: '', apellido: '', documento: '', email: '', telefono: '', direccion: '' }
const form = reactive({ ...EMPTY_FORM })

// Poblar el form cuando se abre en modo edición
watch(() => props.modelValue, (open) => {
  if (open) {
    errorMsg.value   = ''
    emailError.value = ''
    if (props.cliente) {
      Object.assign(form, {
        nombre:    props.cliente.nombre    || '',
        apellido:  props.cliente.apellido  || '',
        documento: props.cliente.documento || '',
        email:     props.cliente.email     || '',
        telefono:  props.cliente.telefono  || '',
        direccion: props.cliente.direccion || '',
      })
    } else {
      Object.assign(form, EMPTY_FORM)
    }
    formRef.value?.resetValidation()
  }
})

// Reglas y máscaras: @/utils/reglasValidacion.js

// ── Check email único (en blur) ──────────────────────────────────────────────
/** Verifica que el correo no esté duplicado. */
async function verificarCorreoUnico() {
  form.email = filtroEmail(form.email, 120)
  emailError.value = ''
  if (!form.email || r.correo(form.email) !== true) return
  // No verificar si el email no cambió en edición
  if (isEdit.value && form.email === props.cliente?.email) return

  checkingEmail.value = true
  try {
    const result = await servicioCliente.verificarCorreo(form.email, props.cliente?.id || null)
    if (result?.disponible === false) {
      emailError.value = `Este email ya está registrado`
    }
  } catch {
    // Ignorar errores de red en el check
  } finally {
    checkingEmail.value = false
  }
}

// ── Guardar ──────────────────────────────────────────────────────────────────
async function save() {
  errorMsg.value = ''
  const { valid } = await formRef.value.validate()
  if (!valid || emailError.value) return

  saving.value = true
  try {
    const payload = {
      nombre:    form.nombre.trim().toUpperCase(),
      apellido:  form.apellido.trim().toUpperCase(),
      documento: form.documento.trim(),
      email:     form.email.trim().toLowerCase(),
      telefono:  form.telefono.trim() || null,
      direccion: form.direccion.trim().toUpperCase() || null
    }

    if (isEdit.value) {
      const updated = await servicioCliente.actualizar(props.cliente.id, payload)
      almacenAplicacion.notificarExito('Cliente actualizado correctamente')
      emit('saved', updated)
    } else {
      const created = await servicioCliente.crear(payload)
      almacenAplicacion.notificarExito('Cliente creado correctamente')
      emit('saved', created)
    }
  } catch (err) {
    errorMsg.value = err.message || 'Error al guardar. Inténtalo nuevamente.'
  } finally {
    saving.value = false
  }
}

function close() {
  emit('update:modelValue', false)
}
</script>
