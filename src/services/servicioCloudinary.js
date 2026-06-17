const NOMBRE_NUBE = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dotoxykvr'
const PRESET_SUBIDA = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'ml_default'
const URL_SUBIDA = `https://api.cloudinary.com/v1_1/${NOMBRE_NUBE}/image/upload`

/** Sube un archivo de imagen a Cloudinary y devuelve la URL segura. */
export async function subirImagenCloudinary(archivo) {
  if (!archivo?.type?.startsWith('image/')) {
    throw new Error('Selecciona un archivo de imagen válido')
  }
  if (archivo.size > 5 * 1024 * 1024) {
    throw new Error('La imagen no debe superar 5 MB')
  }

  const datosFormulario = new FormData()
  datosFormulario.append('file', archivo)
  datosFormulario.append('upload_preset', PRESET_SUBIDA)

  const respuesta = await fetch(URL_SUBIDA, { method: 'POST', body: datosFormulario })
  if (!respuesta.ok) {
    let detalle = ''
    try {
      detalle = (await respuesta.json()).error?.message || ''
    } catch { /* ignorar */ }
    throw new Error(`Cloudinary ${respuesta.status}${detalle ? ': ' + detalle : ''}`)
  }

  const datos = await respuesta.json()
  return datos.secure_url
}
