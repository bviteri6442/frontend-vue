<template>
  <!-- ─── Sidebar de Navegación ─────────────────────────────────────────────── -->
  <v-navigation-drawer
    v-model="almacenAplicacion.barraLateralAbierta"
    :rail="rail"
    permanent
    color="primary"
    class="app-sidebar"
    elevation="4"
  >
    <!-- Header del Sidebar -->
    <div class="sidebar-header d-flex align-center px-4 py-4">
      <div class="logo-container d-flex align-center gap-3">
        <v-icon icon="mdi-store" size="28" color="white" />
        <transition name="fade-slide">
          <div v-if="!rail" class="logo-text">
            <div class="text-white font-weight-bold" style="font-size:17px; line-height:1.1;">PuntoVenta</div>
            <div class="text-white text-caption" style="opacity:0.7;">Sistema de Gestión</div>
          </div>
        </transition>
      </div>
    </div>

    <v-divider color="rgba(255,255,255,0.15)" class="mb-2" />

    <!-- Lista de menú -->
    <v-list density="compact" nav class="px-2">
      <!-- Ítems generales -->
      <template v-for="item in menuItems" :key="item.name">
        <v-list-item
          v-if="!item.adminOnly || almacenAutenticacion.esAdministrador"
          :to="item.path"
          :prepend-icon="item.icon"
          :title="item.title"
          :value="item.name"
          active-class="sidebar-active"
          rounded="lg"
          class="sidebar-item mb-1"
          color="white"
        />
      </template>

      <!-- Divisor Admin -->
      <template v-if="almacenAutenticacion.esAdministrador">
        <v-divider color="rgba(255,255,255,0.15)" class="my-2" />
        <div v-if="!rail" class="text-caption px-3 pb-1" style="color:rgba(255,255,255,0.5); font-size:10px; text-transform:uppercase; letter-spacing:1px;">
          Administración
        </div>

        <template v-for="item in adminMenuItems" :key="item.name">
          <v-list-item
            :to="item.path"
            :prepend-icon="item.icon"
            :title="item.title"
            :value="item.name"
            active-class="sidebar-active"
            rounded="lg"
            class="sidebar-item mb-1"
            color="white"
          />
        </template>
      </template>
    </v-list>

    <!-- Footer: toggle rail + cerrar sesión -->
    <template #append>
      <v-divider color="rgba(255,255,255,0.15)" />
      <div class="pa-2">
        <!-- Cerrar sesión -->
        <v-list-item
          prepend-icon="mdi-logout"
          title="Cerrar Sesión"
          rounded="lg"
          class="sidebar-item"
          color="white"
          @click="manejarCierreSesion"
        />
        <!-- Toggle rail -->
        <v-list-item
          :prepend-icon="rail ? 'mdi-chevron-right' : 'mdi-chevron-left'"
          :title="rail ? 'Expandir' : 'Colapsar'"
          rounded="lg"
          class="sidebar-item"
          color="white"
          @click="rail = !rail"
        />
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAlmacenAutenticacion } from '@/stores/almacenAutenticacion.js'
import { useAlmacenAplicacion }  from '@/stores/almacenAplicacion.js'

const router    = useRouter()
const almacenAutenticacion = useAlmacenAutenticacion()
const almacenAplicacion = useAlmacenAplicacion()
const rail      = ref(false)

// ── Menú general (todos los usuarios) ──────────────────────────────────────
const menuItems = [
  { name: 'Dashboard', path: '/dashboard',    title: 'Dashboard',  icon: 'mdi-view-dashboard'         },
  { name: 'Clientes',  path: '/clientes',     title: 'Clientes',   icon: 'mdi-account-group'           },
  { name: 'Productos', path: '/productos',    title: 'Productos',  icon: 'mdi-package-variant-closed'  },
  { name: 'Ventas',    path: '/ventas',       title: 'Facturas',   icon: 'mdi-receipt-text'            },
]

// ── Menú admin (solo Administrador) ────────────────────────────────────────
const adminMenuItems = [
  { name: 'Usuarios',                path: '/usuarios',                  title: 'Usuarios',          icon: 'mdi-shield-account'           },
  { name: 'Logs',                    path: '/logs',                      title: 'Logs de Acceso',    icon: 'mdi-clipboard-list'           },
  { name: 'ErrorLogs',               path: '/error-logs',                title: 'Error Logs',        icon: 'mdi-alert-circle'             },
  { name: 'Auditoria',               path: '/auditoria',                 title: 'Auditoría',         icon: 'mdi-history'                  },
  { name: 'EliminacionesUsuarios',   path: '/eliminaciones/usuarios',    title: 'Elim. Usuarios',    icon: 'mdi-account-remove'           },
  { name: 'EliminacionesClientes',   path: '/eliminaciones/clientes',    title: 'Elim. Clientes',    icon: 'mdi-account-off'              },
  { name: 'EliminacionesProductos',  path: '/eliminaciones/productos',   title: 'Elim. Productos',   icon: 'mdi-package-variant-remove'   },
  { name: 'EliminacionesVentas',     path: '/eliminaciones/ventas',      title: 'Elim. Facturas',    icon: 'mdi-receipt-text-remove'      },
]

/** Cierra la sesión y redirige al login. */
async function manejarCierreSesion() {
  almacenAutenticacion.limpiarSesion()
  router.push('/login')
}
</script>

<style>
.app-sidebar .sidebar-item {
  color: rgba(255,255,255,0.85) !important;
  transition: background-color 0.15s ease;
}
.app-sidebar .sidebar-item:hover {
  background-color: rgba(255,255,255,0.1) !important;
}
.app-sidebar .sidebar-active {
  background-color: rgba(255,255,255,0.18) !important;
  color: #ffffff !important;
  font-weight: 600 !important;
}
.sidebar-header {
  background: rgba(0,0,0,0.1);
  min-height: 70px;
}
.fade-slide-enter-active, .fade-slide-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.fade-slide-enter-from, .fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}
</style>
