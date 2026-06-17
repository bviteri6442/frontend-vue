import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const srcDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src')

const composableReplacements = [
  [/\bitems,\s*loading,\s*total,\s*page,\s*pageSize,\s*search,\s*load,\s*alEscribirBusqueda/g,
   'elementos, cargando, total, pagina, tamanoPagina, busqueda, cargar, alEscribirBusqueda'],
  [/\bitems,\s*loading,\s*total,\s*page,\s*pageSize,\s*load\b/g,
   'elementos, cargando, total, pagina, tamanoPagina, cargar'],
  [/\bitems,\s*loading,\s*total,\s*page,\s*pageSize\b/g,
   'elementos, cargando, total, pagina, tamanoPagina'],
  [/\bventas,\s*loading,\s*total,\s*page,\s*pageSize/g,
   'ventas: elementos, cargando, total, pagina: pagina, tamanoPagina'],
  [/\{ pageSize: 15 \}/g, '{ tamanoPagina: 15 }'],
  [/\{ pageSize: /g, '{ tamanoPagina: '],
  [/v-model="search"/g, 'v-model="busqueda"'],
  [/:items="items"/g, ':items="elementos"'],
  [/:loading="loading"/g, ':loading="cargando"'],
  [/:page="page"/g, ':page="pagina"'],
  [/:page-size="pageSize"/g, ':page-size="tamanoPagina"'],
  [/@update:page="page = \$event"/g, '@update:page="pagina = $event"'],
  [/\bawait load\(\)/g, 'await cargar()'],
  [/\bload\(\)/g, 'cargar()'],
  [/function handleLogin/g, '/** Procesa el formulario de inicio de sesión. */\nasync function manejarInicioSesion'],
  [/@submit\.prevent="handleLogin"/g, '@submit.prevent="manejarInicioSesion"'],
  [/@keyup\.enter="handleLogin"/g, '@keyup.enter="manejarInicioSesion"'],
  [/function handleLogout/g, '/** Cierra la sesión y redirige al login. */\nasync function manejarCierreSesion'],
  [/function openCreate/g, '/** Abre el modal para crear un registro nuevo. */\nfunction abrirCrear'],
  [/function openEdit/g, '/** Abre el modal para editar un registro existente. */\nfunction abrirEditar'],
  [/function confirmDelete/g, '/** Muestra el diálogo de confirmación de eliminación. */\nfunction confirmarEliminacion'],
  [/function doDelete/g, '/** Ejecuta la eliminación confirmada en el servidor. */\nasync function ejecutarEliminacion'],
  [/function onSaved/g, '/** Recarga la tabla tras guardar un registro. */\nfunction alGuardar'],
  [/function checkEmailUnique/g, '/** Verifica que el correo no esté duplicado. */\nasync function verificarCorreoUnico'],
  [/@blur="checkEmailUnique"/g, '@blur="verificarCorreoUnico"'],
  [/const loading = ref/g, 'const cargando = ref'],
  [/:loading="loading"/g, ':loading="cargando"'],
  [/showPassword/g, 'mostrarContrasena'],
  [/errorMessage/g, 'mensajeError'],
  [/loginForm/g, 'formularioLogin'],
  [/handleLogin/g, 'manejarInicioSesion'],
  [/openCreate/g, 'abrirCrear'],
  [/openEdit/g, 'abrirEditar'],
  [/confirmDelete/g, 'confirmarEliminacion'],
  [/doDelete/g, 'ejecutarEliminacion'],
  [/onSaved/g, 'alGuardar'],
  [/checkEmailUnique/g, 'verificarCorreoUnico'],
  [/snackbarIcon/g, 'iconoNotificacion'],
]

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(p)
    else if (/\.vue$/.test(ent.name)) {
      let c = fs.readFileSync(p, 'utf8')
      const orig = c
      for (const [from, to] of composableReplacements) c = c.replace(from, to)
      if (c !== orig) {
        fs.writeFileSync(p, c)
        console.log('updated', path.relative(srcDir, p))
      }
    }
  }
}

walk(srcDir)
