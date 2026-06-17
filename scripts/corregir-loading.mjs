import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const srcDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src')

const files = [
  'views/auth/LoginView.vue',
  'views/logs/ErrorLogsView.vue',
  'views/eliminaciones/EliminacionesClientesView.vue',
  'views/dashboard/DashboardView.vue',
  'components/ventas/ProductoPickerModal.vue',
  'components/ventas/ClientePickerModal.vue'
]

for (const rel of files) {
  const p = path.join(srcDir, rel)
  let c = fs.readFileSync(p, 'utf8')
  c = c.replace(/\bloading\.value\b/g, 'cargando.value')
  if (rel.includes('ClientePickerModal')) {
    c = c.replace(/v-if="loading"/g, 'v-if="cargando"')
  }
  if (rel.includes('DashboardView')) {
    c = c.replace(/\bloading\b/g, (match, offset, str) => {
      const before = str.slice(Math.max(0, offset - 20), offset)
      if (before.includes('pdf') || before.includes('chart')) return match
      if (str.slice(offset, offset + 15) === 'loading.value') return 'cargando.value'
      const after = str.slice(offset, offset + 20)
      if (/loading="cargando"/.test(after) || /v-if="cargando"/.test(after)) return match
      if (/disabled="cargando"/.test(after)) return match
      if (/v-if="loading"/.test(after)) return 'cargando'
      if (/const cargando = ref/.test(str) && match === 'loading' && /:disabled="loading"/.test(str)) return 'cargando'
      return match
    })
  }
  fs.writeFileSync(p, c)
  console.log('fixed', rel)
}
