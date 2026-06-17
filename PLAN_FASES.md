# Plan por fases — Frontend-Vue

## Fase 1 — Configuración y bug crítico ✅
- `.env.local` para API y Cloudinary
- Servicios con respuesta paginada `{ total, data }`

## Fase 2 — Paginación servidor ✅
- Productos, Clientes, Usuarios, Ventas (15 registros por request)

## Fase 3 — Imágenes ✅
- Cloudinary, avatares, subida en modales

## Fase 4 — Módulos admin + Nueva venta ✅
- **Dashboard**: KPIs con `total` del backend (no array roto)
- **Logs, Auditoría, Elim. Usuarios/Productos/Ventas**: paginación servidor
- **Nueva venta**: modales Cliente/Producto con filtros por chip + paginación
- **Guard al guardar**: ya no alerta “perder venta” tras confirmar; muestra tarjeta de factura creada
- **Inputs**: MAYÚSCULAS en nombres, solo números en teléfono/cédula, descripción alfanumérica

## Probar
1. `python manage.py runserver 56402`
2. `npm run dev` en Frontend-Vue (reiniciar tras cambiar `.env.local`)
3. Nueva venta → modales → confirmar → debe abrir detalle de factura (no redirigir con alerta)
