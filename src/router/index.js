import { createRouter, createWebHistory } from 'vue-router'

// ── LAZY LOADING de vistas (code splitting automático) ──────────────────────
const LoginView                 = () => import('@/views/auth/LoginView.vue')
const DashboardView             = () => import('@/views/dashboard/DashboardView.vue')
const ClientesView              = () => import('@/views/clientes/ClientesView.vue')
const ProductosView             = () => import('@/views/productos/ProductosView.vue')
const VentasView                = () => import('@/views/ventas/VentasView.vue')
const NuevaVentaView            = () => import('@/views/ventas/NuevaVentaView.vue')
const UsuariosView              = () => import('@/views/usuarios/UsuariosView.vue')
const LogsView                  = () => import('@/views/logs/LogsView.vue')
const ErrorLogsView             = () => import('@/views/logs/ErrorLogsView.vue')
const AuditoriaView             = () => import('@/views/auditoria/AuditoriaView.vue')
const EliminacionesUsuariosView = () => import('@/views/eliminaciones/EliminacionesUsuariosView.vue')
const EliminacionesClientesView = () => import('@/views/eliminaciones/EliminacionesClientesView.vue')
const EliminacionesProductosView= () => import('@/views/eliminaciones/EliminacionesProductosView.vue')
const EliminacionesVentasView   = () => import('@/views/eliminaciones/EliminacionesVentasView.vue')

const routes = [
  // ── Auth (sin layout de app) ───────────────────────────────────────────────
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { layout: 'auth', title: 'Iniciar Sesión' }
  },

  // ── Redirección raíz ───────────────────────────────────────────────────────
  { path: '/', redirect: '/dashboard' },

  // ── Rutas generales (requieren autenticación) ──────────────────────────────
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardView,
    meta: { requiresAuth: true, title: 'Dashboard', icon: 'mdi-view-dashboard' }
  },
  {
    path: '/clientes',
    name: 'Clientes',
    component: ClientesView,
    meta: { requiresAuth: true, title: 'Clientes', icon: 'mdi-account-group' }
  },
  {
    path: '/productos',
    name: 'Productos',
    component: ProductosView,
    meta: { requiresAuth: true, title: 'Productos', icon: 'mdi-package-variant-closed' }
  },
  {
    path: '/ventas',
    name: 'Ventas',
    component: VentasView,
    meta: { requiresAuth: true, title: 'Facturas', icon: 'mdi-receipt-text' }
  },
  {
    path: '/ventas/nueva',
    name: 'NuevaVenta',
    component: NuevaVentaView,
    meta: { requiresAuth: true, title: 'Nueva Venta', icon: 'mdi-cart-plus' }
  },

  // ── Rutas solo Admin ───────────────────────────────────────────────────────
  {
    path: '/usuarios',
    name: 'Usuarios',
    component: UsuariosView,
    meta: { requiresAuth: true, adminOnly: true, title: 'Usuarios', icon: 'mdi-shield-account' }
  },
  {
    path: '/logs',
    name: 'Logs',
    component: LogsView,
    meta: { requiresAuth: true, adminOnly: true, title: 'Logs de Acceso', icon: 'mdi-clipboard-list' }
  },
  {
    path: '/error-logs',
    name: 'ErrorLogs',
    component: ErrorLogsView,
    meta: { requiresAuth: true, adminOnly: true, title: 'Error Logs', icon: 'mdi-alert-circle' }
  },
  {
    path: '/auditoria',
    name: 'Auditoria',
    component: AuditoriaView,
    meta: { requiresAuth: true, adminOnly: true, title: 'Auditoría', icon: 'mdi-history' }
  },
  {
    path: '/eliminaciones/usuarios',
    name: 'EliminacionesUsuarios',
    component: EliminacionesUsuariosView,
    meta: { requiresAuth: true, adminOnly: true, title: 'Elim. Usuarios', icon: 'mdi-account-remove' }
  },
  {
    path: '/eliminaciones/clientes',
    name: 'EliminacionesClientes',
    component: EliminacionesClientesView,
    meta: { requiresAuth: true, adminOnly: true, title: 'Elim. Clientes', icon: 'mdi-account-off' }
  },
  {
    path: '/eliminaciones/productos',
    name: 'EliminacionesProductos',
    component: EliminacionesProductosView,
    meta: { requiresAuth: true, adminOnly: true, title: 'Elim. Productos', icon: 'mdi-package-variant-remove' }
  },
  {
    path: '/eliminaciones/ventas',
    name: 'EliminacionesVentas',
    component: EliminacionesVentasView,
    meta: { requiresAuth: true, adminOnly: true, title: 'Elim. Facturas', icon: 'mdi-receipt-text-remove' }
  },

  // ── Ruta catch-all ─────────────────────────────────────────────────────────
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// ── NAVIGATION GUARD ──────────────────────────────────────────────────────────
router.beforeEach((to, _from, next) => {
  const token   = localStorage.getItem('authToken')
  const userRaw = localStorage.getItem('currentUser')
  let isAdmin   = false

  if (userRaw) {
    try {
      const user = JSON.parse(userRaw)
      const rol = (user?.rol || '').toLowerCase()
      const rolNombre = (user?.rolNombre || '').toLowerCase()
      isAdmin = rol === 'admin' || rol === 'administrador' ||
                rolNombre === 'admin' || rolNombre === 'administrador'
    } catch { /* JSON inválido — no admin */ }
  }

  // Actualizar title del documento
  if (to.meta?.title) {
    document.title = `${to.meta.title} — PuntoVenta`
  }

  // Requiere auth y no hay token → login
  if (to.meta?.requiresAuth && !token) {
    return next('/login')
  }

  // Solo admin y no es admin → dashboard
  if (to.meta?.adminOnly && !isAdmin) {
    return next('/dashboard')
  }

  // Está logueado y va a /login → dashboard
  if (to.path === '/login' && token) {
    return next('/dashboard')
  }

  next()
})

export default router
