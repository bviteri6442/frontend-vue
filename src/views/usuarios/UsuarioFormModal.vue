<template>
  <v-dialog :model-value="modelValue" max-width="580" persistent rounded="xl" scrollable @update:model-value="$emit('update:modelValue', $event)">
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-6 pb-4">
        <div class="d-flex align-center gap-3">
          <v-avatar color="primary" size="40" rounded="lg">
            <v-icon :icon="isEdit ? 'mdi-account-edit' : 'mdi-account-plus'" color="white" size="22" />
          </v-avatar>
          <span class="text-h6 font-weight-bold" style="color:#1B5E20;">{{ isEdit ? 'Editar Usuario' : 'Nuevo Usuario' }}</span>
        </div>
        <v-btn icon="mdi-close" variant="text" size="small" @click="close" />
      </v-card-title>
      <v-divider />

      <v-card-text class="pa-6">
        <v-form ref="formRef" @submit.prevent="save">
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field id="usu-nombre" v-model="form.nombre" label="Nombre *" :rules="[r.requerido, r.soloLetras, r.min2, r.max50]" prepend-inner-icon="mdi-badge-account-outline" maxlength="50" counter="50" @input="form.nombre = filtroLetras($event.target.value, 50)" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field id="usu-apellido" v-model="form.apellido" label="Apellido *" :rules="[r.requerido, r.soloLetras, r.min2, r.max50]" prepend-inner-icon="mdi-badge-account-outline" maxlength="50" counter="50" @input="form.apellido = filtroLetras($event.target.value, 50)" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field id="usu-username" v-model="form.nombreUsuario" label="Nombre de Usuario *" :rules="[r.requerido, r.min3, r.max20]" prepend-inner-icon="mdi-account-outline" maxlength="20" counter="20" @input="form.nombreUsuario = filtroSinEspacios($event.target.value, 20).toLowerCase()" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field id="usu-cedula" v-model="form.cedula" label="Cédula" prepend-inner-icon="mdi-card-account-details-outline" :rules="[r.cedulaODoc]" maxlength="10" hint="10 dígitos" @input="form.cedula = filtroNumeros($event.target.value, 10)" />
            </v-col>
            <v-col cols="12">
              <v-text-field id="usu-email" v-model="form.correo" label="Email *" type="email" prepend-inner-icon="mdi-email-outline" :rules="[r.requerido, r.correo]" :error-messages="emailError" :loading="checkingEmail" maxlength="120" @input="form.correo = filtroEmail($event.target.value, 120)" @blur="verificarCorreoUnico" />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select id="usu-rol" v-model="form.rolId" label="Rol *" :items="roles" item-title="nombre" item-value="id" prepend-inner-icon="mdi-shield-account" :rules="[r.requerido]" :loading="loadingRoles" />
            </v-col>
            <v-col v-if="!isEdit" cols="12" sm="6">
              <v-text-field id="usu-pass" v-model="form.contrasena" label="Contraseña *" :type="showPass ? 'text' : 'password'" prepend-inner-icon="mdi-lock-outline" :append-inner-icon="showPass ? 'mdi-eye-off' : 'mdi-eye'" :rules="[r.requerido, r.contrasenaFuerte]" maxlength="128" @input="form.contrasena = filtroContrasena($event.target.value, 128)" @click:append-inner="showPass = !showPass" hint="Mínimo 8 chars: mayúscula, minúscula, número y símbolo" />
            </v-col>
            <v-col cols="12">
              <ImageUploadField
                v-model="form.imagenUrl"
                label="Foto de perfil (opcional)"
                :fallback-name="form.nombre || 'US'"
              />
            </v-col>
          </v-row>

          <v-alert v-if="errorMsg" type="error" variant="tonal" rounded="lg" class="mt-3" closable @click:close="errorMsg = ''">{{ errorMsg }}</v-alert>
        </v-form>
      </v-card-text>

      <v-divider />
      <v-card-actions class="pa-4 gap-2">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="close">Cancelar</v-btn>
        <v-btn id="usu-save" color="primary" rounded="lg" :loading="saving" prepend-icon="mdi-content-save" class="font-weight-semibold" @click="save">
          {{ isEdit ? 'Guardar' : 'Crear Usuario' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useAlmacenAplicacion }   from '@/stores/almacenAplicacion.js'
import { servicioUsuario } from '@/services/servicioUsuario.js'
import { servicioRol }     from '@/services/serviciosVarios.js'
import { reglasValidacion as reglas, filtroLetras, filtroNumeros, filtroEmail, filtroSinEspacios, filtroContrasena } from '@/utils/reglasValidacion.js'
import ImageUploadField from '@/components/common/ImageUploadField.vue'

const props = defineProps({ modelValue: Boolean, usuario: Object })
const emit  = defineEmits(['update:modelValue', 'saved'])

const almacenAplicacion = useAlmacenAplicacion()
const formRef  = ref(null)
const saving   = ref(false)
const showPass = ref(false)
const roles    = ref([])
const loadingRoles  = ref(false)
const checkingEmail = ref(false)
const emailError    = ref('')
const errorMsg      = ref('')

const isEdit = computed(() => !!props.usuario?.id)

const EMPTY = { nombre: '', apellido: '', nombreUsuario: '', correo: '', cedula: '', rolId: null, contrasena: '', imagenUrl: '' }
const form  = reactive({ ...EMPTY })

onMounted(async () => {
  loadingRoles.value = true
  try { roles.value = await servicioRol.obtenerTodos() } finally { loadingRoles.value = false }
})

watch(() => props.modelValue, open => {
  if (open) {
    errorMsg.value = ''; emailError.value = ''
    Object.assign(form, props.usuario ? {
      nombre:       props.usuario.nombre       || '',
      apellido:     props.usuario.apellido     || '',
      nombreUsuario:props.usuario.nombreUsuario|| '',
      correo:       props.usuario.correo       || props.usuario.email || '',
      cedula:       props.usuario.cedula       || '',
      rolId:        props.usuario.rolId        || null,
      contrasena:   '',
      imagenUrl:    props.usuario.imagenUrl    || ''
    } : { ...EMPTY })
    formRef.value?.resetValidation()
  }
})

const r = {
  ...reglas,
  min3: v => String(v ?? '').length >= 3 || 'Mínimo 3 caracteres',
  max20: v => String(v ?? '').length <= 20 || 'Máximo 20 caracteres',
}

/** Verifica que el correo no esté duplicado. */
async function verificarCorreoUnico() {
  form.correo = filtroEmail(form.correo, 120)
  emailError.value = ''
  if (!form.correo || reglas.correo(form.correo) !== true) return
  if (isEdit.value && form.correo === (props.usuario?.correo || props.usuario?.email)) return
  checkingEmail.value = true
  try {
    const result = await servicioUsuario.verificarCorreo(form.correo, props.usuario?.id || null)
    if (result?.disponible === false) emailError.value = 'Este email ya está en uso'
  } catch {} finally { checkingEmail.value = false }
}

async function save() {
  errorMsg.value = ''
  const { valid } = await formRef.value.validate()
  if (!valid || emailError.value) return
  saving.value = true
  try {
    const payload = {
      Nombre:        form.nombre.trim().toUpperCase(),
      Apellido:      form.apellido.trim().toUpperCase(),
      NombreUsuario: form.nombreUsuario.trim().toLowerCase(),
      Email:         form.correo.trim().toLowerCase(),
      Cedula:        form.cedula?.trim() || null,
      RolId:         form.rolId,
      ...(!isEdit.value && { Contrasena: filtroContrasena(form.contrasena, 128) })
    }
    let userId = props.usuario?.id
    if (isEdit.value) {
      await servicioUsuario.actualizar(props.usuario.id, payload)
      almacenAplicacion.notificarExito('Usuario actualizado')
    } else {
      const created = await servicioUsuario.crear(payload)
      userId = created?.id || created?.usuarioId
      almacenAplicacion.notificarExito('Usuario creado')
    }
    if (form.imagenUrl?.trim() && userId) {
      await servicioUsuario.actualizarImagen(userId, form.imagenUrl.trim())
    }
    emit('saved')
  } catch (err) { errorMsg.value = err.message || 'Error al guardar' }
  finally { saving.value = false }
}

function close() { emit('update:modelValue', false) }
</script>
