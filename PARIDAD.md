# Paridad Frontend-Vue ↔ frontend-web-facturas

## Configuración API — `.env.local`

Copia `.env.local.example` → `.env.local` y edita:

```env
VITE_API_URL=/api
VITE_API_PROXY_TARGET=http://127.0.0.1:56402
```

Reinicia `npm run dev` después de cada cambio en `.env.local`.

## Conexión API (desarrollo)

- Proxy Vite: `/api` → `VITE_API_PROXY_TARGET` (backend Python por defecto puerto 56402)
- Ejecutar backend: `python manage.py runserver 56402`

## Módulos alineados

| Módulo | Vue | Validaciones / notas |
|--------|-----|----------------------|
| Auth / Login | `LoginView.vue` | Reglas centralizadas, contraseña fuerte en registro |
| Clientes | `ClientesView` + `ClienteFormModal` | Cédula/RUC, email único, teléfono 7–10 dígitos |
| Ventas | `VentasView.vue` | Filtros fecha/estado, búsqueda, editar cantidades, PDF, anular |
| Nueva venta | `NuevaVentaView.vue` | Stock, productos activos, guard al salir |
| Error logs | `ErrorLogsView.vue` | Filtros, marcar revisado con notas |
| Elim. clientes | `EliminacionesClientesView.vue` | Paginación servidor, reactivar, delete permanente |

## Utilidades compartidas

- `src/utils/validationRules.js` — reglas Vuetify reutilizables
- `src/utils/apiResponse.js` — respuestas paginadas `{ total, data }`

## Rendimiento

- Listas usan `useServerTable`: 10–15 registros por request (no descarga todo el inventario).
- Bug corregido: antes `getAll()` devolvía `{ total, data }` y la tabla mostraba **0 filas**.

## Imágenes (Cloudinary)

- Variables en `.env.local`: `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`
- Subida en modales Producto / Usuario; avatar en topbar y tablas.

## Pendiente menor (opcional)

- Perfil editable (cambiar contraseña) en modal topbar
- Caché Pinia para listas visitadas recientemente
