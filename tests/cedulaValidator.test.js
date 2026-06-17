import { describe, it, expect } from 'vitest'
import { validarCedulaEcuatoriana, CEDULAS_VALIDAS_PRUEBA } from '../src/utils/validadorCedula.js'

describe('validarCedulaEcuatoriana — Algoritmo Módulo 10', () => {

  // ── Cédulas VÁLIDAS (del archivo CEDULAS_VALIDAS.txt) ───────────────────────
  describe('Cédulas válidas conocidas', () => {
    CEDULAS_VALIDAS_PRUEBA.forEach(cedula => {
      it(`debe aceptar cédula válida: ${cedula}`, () => {
        expect(validarCedulaEcuatoriana(cedula)).toBe(true)
      })
    })
  })

  // ── Cédulas INVÁLIDAS ───────────────────────────────────────────────────────
  describe('Cédulas inválidas', () => {
    it('rechaza cadena vacía', () => {
      expect(validarCedulaEcuatoriana('')).toBe(false)
    })
    it('rechaza null', () => {
      expect(validarCedulaEcuatoriana(null)).toBe(false)
    })
    it('rechaza undefined', () => {
      expect(validarCedulaEcuatoriana(undefined)).toBe(false)
    })
    it('rechaza menos de 10 dígitos', () => {
      expect(validarCedulaEcuatoriana('123456789')).toBe(false)
    })
    it('rechaza más de 10 dígitos', () => {
      expect(validarCedulaEcuatoriana('12345678901')).toBe(false)
    })
    it('rechaza letras en la cédula', () => {
      expect(validarCedulaEcuatoriana('123456789A')).toBe(false)
    })
    it('rechaza provincia 00 (inválida)', () => {
      expect(validarCedulaEcuatoriana('0012345678')).toBe(false)
    })
    it('rechaza provincia 25 (inválida)', () => {
      expect(validarCedulaEcuatoriana('2512345678')).toBe(false)
    })
    it('rechaza tercer dígito 6 (personas jurídicas — fuera de scope)', () => {
      // Tercer dígito > 5 no aplica para personas naturales
      expect(validarCedulaEcuatoriana('1760001560')).toBe(false)
    })
    it('rechaza dígito verificador incorrecto', () => {
      // Cédula válida con último dígito modificado
      expect(validarCedulaEcuatoriana('2426275001')).toBe(false)
    })
    it('rechaza cédulas de todos ceros', () => {
      expect(validarCedulaEcuatoriana('0000000000')).toBe(false)
    })
    it('rechaza cédula con espacios', () => {
      expect(validarCedulaEcuatoriana('2426 275000')).toBe(false)
    })
  })
})
