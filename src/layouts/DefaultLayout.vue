<template>
  <v-app>
    <!-- ─── App Layout con Sidebar + Topbar ─────────────────────────────── -->
    <AppSidebar />
    <AppTopbar />

    <!-- ─── Contenido principal ──────────────────────────────────────────── -->
    <v-main class="main-content">
      <div class="page-container">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </v-main>

    <!-- ─── Snackbar global ───────────────────────────────────────────────── -->
    <v-snackbar
      v-model="almacenAplicacion.notificacion.mostrar"
      :color="almacenAplicacion.notificacion.color"
      :timeout="almacenAplicacion.notificacion.tiempo"
      location="bottom right"
      rounded="lg"
      elevation="6"
    >
      <div class="d-flex align-center gap-2">
        <v-icon :icon="iconoNotificacion" size="20" />
        <span>{{ almacenAplicacion.notificacion.mensaje }}</span>
      </div>
      <template #actions>
        <v-btn
          variant="text"
          icon="mdi-close"
          size="small"
          @click="almacenAplicacion.notificacion.mostrar = false"
        />
      </template>
    </v-snackbar>
  </v-app>
</template>

<script setup>
import { computed } from 'vue'
import { useAlmacenAplicacion } from '@/stores/almacenAplicacion.js'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppTopbar  from '@/components/layout/AppTopbar.vue'

const almacenAplicacion = useAlmacenAplicacion()

const iconoNotificacion = computed(() => {
  const map = {
    success: 'mdi-check-circle',
    error:   'mdi-alert-circle',
    warning: 'mdi-alert',
    info:    'mdi-information'
  }
  return map[almacenAplicacion.notificacion.color] || 'mdi-information'
})
</script>

<style scoped>
.main-content {
  background-color: #F9FBF9;
}
.page-container {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Transición de páginas */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.page-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
