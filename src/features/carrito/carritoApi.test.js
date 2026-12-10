import { beforeEach, describe, expect, it, vi } from 'vitest'
import { pedirApi } from '../../services/api.js'
import { errorApi } from '../../test/respuestas.js'
import { agregarItem, obtenerCarrito, vaciar } from './carritoApi.js'

vi.mock('../../services/api.js', () => ({ pedirApi: vi.fn() }))

const carrito = { id: 1, items: [], cantidadProductos: 0 }

describe('carritoApi', () => {
  beforeEach(() => {
    pedirApi.mockReset()
  })

  it('obtenerCarrito devuelve el carrito si ya existe', async () => {
    pedirApi.mockResolvedValueOnce(carrito)

    await expect(obtenerCarrito()).resolves.toEqual(carrito)
    expect(pedirApi).toHaveBeenCalledTimes(1)
  })

  it('obtenerCarrito lo crea si el back responde 404', async () => {
    pedirApi.mockRejectedValueOnce(errorApi(404)).mockResolvedValueOnce(carrito)

    await expect(obtenerCarrito()).resolves.toEqual(carrito)
    expect(pedirApi).toHaveBeenLastCalledWith('/api/carrito', { method: 'POST' })
  })

  it('si otro pedido ya lo creo (409), lo vuelve a pedir', async () => {
    pedirApi
      .mockRejectedValueOnce(errorApi(404))
      .mockRejectedValueOnce(errorApi(409))
      .mockResolvedValueOnce(carrito)

    await expect(obtenerCarrito()).resolves.toEqual(carrito)
    expect(pedirApi).toHaveBeenCalledTimes(3)
  })

  it('otros errores se propagan', async () => {
    pedirApi.mockRejectedValueOnce(errorApi(401))

    await expect(obtenerCarrito()).rejects.toMatchObject({ status: 401 })
    expect(pedirApi).toHaveBeenCalledTimes(1)
  })

  it('agregarItem manda el producto y la cantidad', async () => {
    pedirApi.mockResolvedValueOnce(carrito)

    await agregarItem(7, 2)

    expect(pedirApi).toHaveBeenCalledWith('/api/carrito/items', {
      method: 'POST',
      body: JSON.stringify({ productoId: 7, cantidad: 2 }),
    })
  })

  it('vaciar usa DELETE sobre los items', async () => {
    pedirApi.mockResolvedValueOnce(null)

    await vaciar()

    expect(pedirApi).toHaveBeenCalledWith('/api/carrito/items', { method: 'DELETE' })
  })
})
