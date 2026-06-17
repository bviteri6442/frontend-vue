/**
 * Validador de Cédula Ecuatoriana — Algoritmo Módulo 10
 * Compatible con Backend: CedulaValidator.ValidarCedulaEcuatoriana()
 */

/** Valida una cédula ecuatoriana de 10 dígitos con algoritmo módulo 10. */
export function validarCedulaEcuatoriana(cedula) {
  if (!cedula || typeof cedula !== 'string') return false
  if (cedula.length !== 10) return false
  if (!/^\d{10}$/.test(cedula)) return false

  const provincia = parseInt(cedula.substring(0, 2), 10)
  if (provincia < 1 || provincia > 24) return false

  const tercerDigito = parseInt(cedula[2], 10)
  if (tercerDigito < 0 || tercerDigito > 5) return false

  const factores = [2, 1, 2, 1, 2, 1, 2, 1, 2]
  let suma = 0

  for (let i = 0; i < 9; i++) {
    let producto = parseInt(cedula[i], 10) * factores[i]
    if (producto >= 10) producto -= 9
    suma += producto
  }

  const residuo = suma % 10
  const digitoVerificadorCalculado = residuo === 0 ? 0 : 10 - residuo

  return digitoVerificadorCalculado === parseInt(cedula[9], 10)
}

/** Cédulas válidas para pruebas unitarias */
export const CEDULAS_VALIDAS_PRUEBA = [
  '2426275000', '2049200559', '1047169691', '2217944038',
  '1613046109', '1057496331', '2330833449', '0424878239',
  '1414187870', '0856308697', '0906191622', '1300788989',
  '2340551841', '1602973743', '1631645783', '0524267796',
  '2258298781', '2113199927', '0651190084', '0640103750'
]
