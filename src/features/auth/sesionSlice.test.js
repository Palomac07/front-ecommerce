import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cliente, crearStore, sesionCon, vendedor } from '../../test/crearStore.js'
import { errorApi } from '../../test/respuestas.js'
import { login, logout, obtenerMiCuenta } from './authApi.js'
import {
  cerrarSesion,
  iniciarSesion,
  restaurarSesion,
  selectEsVendedor,
  selectEstaLogueado,
  selectSesionVerificada,
  sesionVencida,
} from './sesionSlice.js'

vi.mock('./authApi.js', () => ({
  login: vi.fn(),
  logout: vi.fn(),
  obtenerMiCuenta: vi.fn(),
}))

describe('sesionSlice', () => {
  beforeEach(() => {
    vi.mocked(login).mockReset()
    vi.mocked(logout).mockReset()
    vi.mocked(obtenerMiCuenta).mockReset()
  })

  it('arranca verificando, sin usuario', () => {
    const state = crearStore().getState()
    expect(selectSesionVerificada(state)).toBe(false)
    expect(selectEstaLogueado(state)).toBe(false)
  })

  it('restaurarSesion recupera al usuario de la cookie', async () => {
    obtenerMiCuenta.mockResolvedValue(vendedor)
    const store = crearStore()

    await store.dispatch(restaurarSesion())

    expect(selectSesionVerificada(store.getState())).toBe(true)
    expect(selectEsVendedor(store.getState())).toBe(true)
  })

  it('restaurarSesion con 401 termina sin usuario y sin error', async () => {
    obtenerMiCuenta.mockRejectedValue(errorApi(401))
    const store = crearStore()

    await store.dispatch(restaurarSesion())

    expect(store.getState().sesion).toMatchObject({ usuario: null, estado: 'listo', error: null })
  })

  it('iniciarSesion guarda el usuario y marca cargando mientras espera', async () => {
    let responder
    login.mockReturnValue(new Promise((resolve) => { responder = resolve }))
    const store = crearStore()

    const pedido = store.dispatch(iniciarSesion({ email: 'cliente@demo.com', password: 'Demo1234' }))
    expect(store.getState().sesion.cargando).toBe(true)

    responder({ token: 'x', usuario: cliente })
    await pedido

    expect(store.getState().sesion).toMatchObject({ usuario: cliente, cargando: false, error: null })
  })

  it('iniciarSesion rechazado deja el mensaje del back', async () => {
    login.mockRejectedValue(errorApi(401, 'Email o contraseña incorrectos'))
    const store = crearStore()

    const resultado = await store.dispatch(iniciarSesion({ email: 'x@x.com', password: 'mal' }))

    expect(resultado.type).toBe('sesion/iniciar/rejected')
    expect(store.getState().sesion.error).toBe('Email o contraseña incorrectos')
    expect(store.getState().sesion.usuario).toBeNull()
  })

  it('cerrarSesion borra al usuario aunque el back no responda', async () => {
    logout.mockRejectedValue(new Error('No se pudo conectar con el servidor'))
    const store = crearStore({ sesion: sesionCon(cliente) })

    await store.dispatch(cerrarSesion())

    expect(selectEstaLogueado(store.getState())).toBe(false)
  })

  it('sesionVencida saca al usuario', () => {
    const store = crearStore({ sesion: sesionCon(cliente) })

    store.dispatch(sesionVencida())

    expect(store.getState().sesion.usuario).toBeNull()
  })
})
