<template>
  <v-app-bar elevation="1" color="surface" border="b" class="app-topbar">
    <!-- Título de la página actual -->
    <v-app-bar-title>
      <div class="d-flex align-center gap-2">
        <v-icon :icon="currentRoute?.meta?.icon || 'mdi-circle-small'" color="primary" size="22" />
        <span class="text-h6 font-weight-semibold" style="color: #1B5E20;">
          {{ currentRoute?.meta?.title || 'PuntoVenta' }}
        </span>
      </div>
    </v-app-bar-title>

    <template #append>
      <div class="d-flex align-center gap-2 pr-4">
        <!-- Chip de rol -->
        <v-chip
          :color="almacenAutenticacion.esAdministrador ? 'primary' : 'secondary'"
          variant="tonal"
          size="small"
          label
        >
          <v-icon start icon="mdi-shield-check" size="14" />
          {{ almacenAutenticacion.rolUsuario || 'Usuario' }}
        </v-chip>

        <!-- Botón de perfil -->
        <v-btn
          variant="text"
          rounded="lg"
          class="text-none"
          @click="profileDialog = true"
        >
          <template #prepend>
            <EntityAvatar
              :src="almacenAutenticacion.usuarioActual?.imagenUrl"
              :name="almacenAutenticacion.usuarioActual?.nombre || almacenAutenticacion.nombreCompletoUsuario"
              :second-name="almacenAutenticacion.usuarioActual?.apellido"
              :size="32"
            />
          </template>
          <span class="text-body-2 font-weight-medium" style="color:#1A1A1A;">
            {{ almacenAutenticacion.nombreCompletoUsuario }}
          </span>
          <v-icon icon="mdi-chevron-down" size="16" class="ml-1" color="grey" />
        </v-btn>
      </div>
    </template>
  </v-app-bar>

  <!-- ─── Dialog de Perfil ───────────────────────────────────────────────────── -->
  <v-dialog v-model="profileDialog" max-width="420" rounded="xl">
    <v-card rounded="xl">
      <v-card-title class="pa-6 pb-4">
        <div class="d-flex align-center gap-4">
          <EntityAvatar
            :src="almacenAutenticacion.usuarioActual?.imagenUrl"
            :name="almacenAutenticacion.usuarioActual?.nombre || almacenAutenticacion.nombreCompletoUsuario"
            :second-name="almacenAutenticacion.usuarioActual?.apellido"
            :size="56"
            text-class="text-h6"
          />
          <div>
            <div class="text-h6 font-weight-bold">{{ almacenAutenticacion.nombreCompletoUsuario }}</div>
            <div class="text-caption text-medium-emphasis">{{ almacenAutenticacion.usuarioActual?.correo || '' }}</div>
          </div>
        </div>
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <v-list density="compact">
          <v-list-item prepend-icon="mdi-shield-account" title="Rol">
            <template #append>
              <v-chip color="primary" size="small" label>{{ almacenAutenticacion.rolUsuario }}</v-chip>
            </template>
          </v-list-item>
          <v-list-item
            prepend-icon="mdi-identifier"
            title="ID de Usuario"
            :subtitle="String(almacenAutenticacion.idUsuario || '—')"
          />
        </v-list>
      </v-card-text>

      <v-card-actions class="pa-4 pt-0 gap-2">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="profileDialog = false">Cerrar</v-btn>
        <v-btn
          color="error"
          variant="tonal"
          rounded="lg"
          prepend-icon="mdi-logout"
          @click="manejarCierreSesion"
        >
          Cerrar Sesión
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAlmacenAutenticacion } from '@/stores/almacenAutenticacion.js'
import { servicioUsuario } from '@/services/servicioUsuario.js'
import EntityAvatar from '@/components/common/EntityAvatar.vue'

const almacenAutenticacion = useAlmacenAutenticacion()
const route         = useRoute()
const router        = useRouter()
const profileDialog = ref(false)
const currentRoute  = computed(() => route)

onMounted(async () => {
  if (!almacenAutenticacion.idUsuario || !almacenAutenticacion.estaAutenticado) return
  try {
    const u = await servicioUsuario.obtenerPorId(almacenAutenticacion.idUsuario)
    if (u?.imagenUrl) almacenAutenticacion.actualizarUsuario({ imagenUrl: u.imagenUrl })
  } catch { /* perfil sin imagen */ }
})

/** Cierra la sesión y redirige al login. */
async function manejarCierreSesion() {
  profileDialog.value = false
  almacenAutenticacion.limpiarSesion()
  router.push('/login')
}
</script>

<style scoped>
.app-topbar {
  border-bottom: 1px solid #E8F5E9 !important;
}
</style>
