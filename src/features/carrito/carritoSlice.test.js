import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cliente, crearStore, sesionCon } from '../../test/crearStore.js'
import { errorApi } from '../../test/respuestas.js'
import { cerrarSesion, sesionVencida } from '../auth/sesionSlice.js'
import { agregarItem, checkout, obtenerCarrito } from './carritoApi.js'
import {
  agregarAlCarrito,
  cargarCarrito,
  finalizarCompra,
  selectCantidadCarrito,
  selectProcesandoCarrito,
} from './carritoSlice.js'

vi.mock('./carritoApi.js', () => ({
  obtenerCarrito: vi.fn(),
  agregarItem: vi.fn(),
  cambiarCantidad: vi.fn(),
  quitarItem: vi.fn(),
  vaciar: vi.fn(),
  checkout: vi.fn(),
}))
vi.mock('../auth/authApi.js', () => ({ login: vi.fn(), logout: vi.fn(), obtenerMiCuenta: vi.fn() }))

const carritoCon = (cantidadProductos) => ({ id: 1, items: [], cantidadProductos, total: 0 })

describe('carritoSlice', () => {
  beforeEach(() => {
    vi.mocked(obtenerCarrito).mockReset()
    vi.mocked(agregarItem).mockReset()
    vi.mocked(checkout).mockReset()
  })

  it('sin sesion no pide el carrito', async () => {
    const store = crearStore()

    await store.dispatch(cargarCarrito())

    expect(obtenerCarrito).not.toHaveBeenCalled()
    expect(store.getState().carrito.estado).toBe('inactivo')
  })

  it('con sesion carga el carrito y el contador', async () => {
    obtenerCarrito.mockResolvedValue(carritoCon(3))
    const store = crearStore({ sesion: sesionCon(cliente) })

    await store.dispatch(cargarCarrito())

    expect(store.getState().carrito.estado).toBe('listo')
    expect(selectCantidadCarrito(store.getState())).toBe(3)
  })

  it('agregar actualiza el carrito y marca procesando mientras espera', async () => {
    let responder
    agregarItem.mockReturnValue(new Promise((resolve) => { responder = resolve }))
    const store = crearStore({ sesion: sesionCon(cliente) })

    const pedido = store.dispatch(agregarAlCarrito({ productoId: 7, cantidad: 2 }))
    expect(selectProcesandoCarrito(store.getState())).toBe(true)

    responder(carritoCon(2))
    await pedido

    expect(agregarItem).toHaveBeenCalledWith(7, 2)
    expect(selectProcesandoCarrito(store.getState())).toBe(false)
    expect(selectCantidadCarrito(store.getState())).toBe(2)
  })

  it('un rechazo conserva el status HTTP para distinguir sin stock de sin sesion', async () => {
    agregarItem.mockRejectedValue(errorApi(409, 'Stock insuficiente'))
    const store = crearStore({ sesion: sesionCon(cliente) })

    const resultado = await store.dispatch(agregarAlCarrito({ productoId: 7, cantidad: 99 }))

    expect(resultado.payload).toEqual({ mensaje: 'Stock insuficiente', status: 409 })
    expect(selectProcesandoCarrito(store.getState())).toBe(false)
  })

  it('finalizarCompra devuelve el comprobante y deja el carrito vacio', async () => {
    checkout.mockResolvedValue({ montoTotal: 1000, mensaje: 'Checkout realizado con éxito' })
    obtenerCarrito.mockResolvedValue(carritoCon(0))
    const store = crearStore({
      sesion: sesionCon(cliente),
      carrito: { carrito: carritoCon(2), estado: 'listo', error: null, procesando: false },
    })

    const resultado = await store.dispatch(finalizarCompra()).unwrap()

    expect(resultado.resultado.montoTotal).toBe(1000)
    expect(selectCantidadCarrito(store.getState())).toBe(0)
  })

  it.each([
    ['cerrarSesion', cerrarSesion.fulfilled()],
    ['sesionVencida', sesionVencida()],
  ])('%s descarta el carrito del usuario anterior', (_, accion) => {
    const store = crearStore({
      sesion: sesionCon(cliente),
      carrito: { carrito: carritoCon(4), estado: 'listo', error: null, procesando: false },
    })

    store.dispatch(accion)

    expect(store.getState().carrito).toEqual({ carrito: null, estado: 'inactivo', error: null, procesando: false })
  })
})
