<template>
  <!--
    BaseConfirm — Dialog de confirmación reutilizable
    Uso (desde el padre):
      const confirm = useConfirm()
      const ok = await confirm('¿Eliminar cliente?', 'Esta acción no se puede deshacer.', 'error')

    O como componente:
      <BaseConfirm v-model="show" title="Confirmar" message="¿Seguro?" @confirm="doIt" />
  -->
  <v-dialog v-model="model" max-width="420" persistent rounded="xl">
    <v-card rounded="xl">
      <v-card-text class="pa-6 text-center">
        <v-avatar :color="iconColor" size="64" class="mb-4" rounded="xl">
          <v-icon :icon="iconName" size="36" color="white" />
        </v-avatar>
        <div class="text-h6 font-weight-bold mb-2">{{ title }}</div>
        <div class="text-body-2 text-medium-emphasis">{{ message }}</div>
      </v-card-text>
      <v-card-actions class="pa-4 pt-0 gap-2 justify-center">
        <v-btn
          variant="tonal"
          rounded="lg"
          min-width="100"
          @click="emit('cancel'); model = false"
        >
          Cancelar
        </v-btn>
        <v-btn
          :color="confirmColor"
          rounded="lg"
          min-width="120"
          :loading="loading"
          class="font-weight-semibold"
          @click="emit('confirm')"
        >
          {{ confirmText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed } from 'vue'

const model = defineModel({ type: Boolean, default: false })

const props = defineProps({
  title:       { type: String, default: '¿Confirmar acción?' },
  message:     { type: String, default: '¿Estás seguro de que deseas continuar?' },
  type:        { type: String, default: 'warning' }, // warning | error | info | success
  confirmText: { type: String, default: 'Confirmar' },
  loading:     { type: Boolean, default: false }
})

const emit = defineEmits(['confirm', 'cancel'])

const colorMap = {
  warning: { color: 'warning', icon: 'mdi-alert' },
  error:   { color: 'error',   icon: 'mdi-alert-circle' },
  info:    { color: 'info',    icon: 'mdi-information' },
  success: { color: 'success', icon: 'mdi-check-circle' }
}

const iconColor    = computed(() => colorMap[props.type]?.color || 'warning')
const iconName     = computed(() => colorMap[props.type]?.icon  || 'mdi-alert')
const confirmColor = computed(() => props.type === 'error' ? 'error' : 'primary')
</script>
