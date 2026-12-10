import { describe, expect, it } from 'vitest'
import { hayErrores, validarLogin, validarRegistro } from './validaciones.js'

const registroValido = {
  username: 'ana',
  email: 'ana@mail.com',
  password: 'secreta1',
  confirmarPassword: 'secreta1',
  nombre: 'Ana',
  apellido: 'Perez',
}

describe('validarLogin', () => {
  it('sin errores devuelve un objeto vacio', () => {
    const errores = validarLogin({ email: 'ana@mail.com', password: 'x' })
    expect(errores).toEqual({})
    expect(hayErrores(errores)).toBe(false)
  })

  it('marca los campos vacios', () => {
    expect(validarLogin({ email: '  ', password: '' })).toEqual({
      email: 'El email es obligatorio',
      password: 'La contraseña es obligatoria',
    })
  })

  it('rechaza un email sin formato', () => {
    expect(validarLogin({ email: 'ana@mail', password: 'x' }).email)
      .toBe('El email no tiene un formato válido')
  })
})

describe('validarRegistro', () => {
  it('acepta un registro completo', () => {
    expect(validarRegistro(registroValido)).toEqual({})
  })

  it('pide al menos 6 caracteres de contraseña', () => {
    const errores = validarRegistro({ ...registroValido, password: '123', confirmarPassword: '123' })
    expect(errores).toEqual({ password: 'La contraseña debe tener al menos 6 caracteres' })
  })

  it('las contraseñas tienen que coincidir', () => {
    const errores = validarRegistro({ ...registroValido, confirmarPassword: 'otra' })
    expect(errores.confirmarPassword).toBe('Las contraseñas no coinciden')
  })

  it('respeta el largo maximo del back', () => {
    const errores = validarRegistro({ ...registroValido, nombre: 'a'.repeat(51) })
    expect(errores.nombre).toBe('El nombre no puede superar los 50 caracteres')
    expect(hayErrores(errores)).toBe(true)
  })
})
