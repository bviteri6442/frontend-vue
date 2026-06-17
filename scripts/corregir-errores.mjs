import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const srcDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src')

const fixes = [
  [/:reglasValidacion=/g, ':rules='],
  [/@click="handleLogout"/g, '@click="manejarCierreSesion"'],
  [/async \/\*\* ([^*]+) \*\/\s*\nasync function/g, '/** $1 */\nasync function'],
  [/async \/\*\* ([^*]+) \*\/\s*\nfunction/g, '/** $1 */\nasync function'],
  [/const appStore\s+=/g, 'const almacenAplicacion ='],
  [/loadVentasBase/g, 'cargarVentasBase'],
  [/function loadVentas/g, '/** Recarga la lista de ventas con los filtros actuales. */\nasync function cargarVentas'],
  [/loadVentas\(\)/g, 'cargarVentas()'],
  [/@click="loadVentas"/g, '@click="cargarVentas"'],
  [/ventas\.value/g, 'elementos.value'],
  [/:items="ventasFiltradas"/g, ':items="ventasFiltradas"'],
]

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(p)
    else if (/\.vue$/.test(ent.name)) {
      let c = fs.readFileSync(p, 'utf8')
      const orig = c
      for (const [from, to] of fixes) c = c.replace(from, to)
      if (c !== orig) {
        fs.writeFileSync(p, c)
        console.log('fixed', path.relative(srcDir, p))
      }
    }
  }
}

walk(srcDir)
