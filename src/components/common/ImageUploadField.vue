<template>
  <div>
    <div class="text-caption font-weight-medium mb-2 text-medium-emphasis">{{ label }}</div>
    <div class="d-flex align-center gap-4 flex-wrap">
      <EntityAvatar
        :src="previewUrl"
        :name="fallbackName"
        :size="72"
      />
      <div class="flex-grow-1" style="min-width: 200px;">
        <v-text-field
          v-model="urlModel"
          label="URL de imagen"
          placeholder="https://..."
          variant="outlined"
          density="compact"
          rounded="lg"
          hide-details="auto"
          prepend-inner-icon="mdi-link"
          :rules="urlRules"
          @update:model-value="alCambiarUrl"
        />
        <v-btn
          variant="tonal"
          color="primary"
          size="small"
          rounded="lg"
          class="mt-2"
          prepend-icon="mdi-upload"
          :loading="uploading"
          @click="abrirSelectorArchivo"
        >
          Subir archivo
        </v-btn>
        <input
          ref="fileRef"
          type="file"
          accept="image/*"
          class="d-none"
          @change="alSeleccionarArchivo"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import EntityAvatar from '@/components/common/EntityAvatar.vue'
import { subirImagenCloudinary } from '@/services/servicioCloudinary.js'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Imagen' },
  fallbackName: { type: String, default: 'IMG' },
  required: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue'])

const almacenAplicacion = useAlmacenAplicacion()
const fileRef = ref(null)
const uploading = ref(false)
const urlModel = ref(props.modelValue || '')

const previewUrl = computed(() => urlModel.value?.trim() || '')

const urlRules = [
  v => !props.required || !!v?.trim() || 'Imagen requerida',
  v => !v?.trim() || /^https?:\/\/.+/i.test(v) || 'URL debe comenzar con http:// o https://',
  v => !v?.includes(' ') || 'La URL no debe contener espacios'
]

watch(() => props.modelValue, v => { urlModel.value = v || '' })

/** Sincroniza la URL escrita manualmente con el modelo del formulario. */
function alCambiarUrl(valor) {
  const limpio = (valor || '').replace(/\s/g, '')
  urlModel.value = limpio
  emit('update:modelValue', limpio)
}

/** Abre el selector de archivo del sistema. */
function abrirSelectorArchivo() {
  fileRef.value?.click()
}

/** Sube el archivo seleccionado a Cloudinary y actualiza la URL. */
async function alSeleccionarArchivo(evento) {
  const archivo = evento.target.files?.[0]
  evento.target.value = ''
  if (!archivo) return

  uploading.value = true
  try {
    const url = await subirImagenCloudinary(archivo)
    urlModel.value = url
    emit('update:modelValue', url)
    almacenAplicacion.notificarExito('Imagen subida correctamente')
  } catch (err) {
    almacenAplicacion.notificarError(err.message || 'Error al subir imagen')
  } finally {
    uploading.value = false
  }
}
</script>
