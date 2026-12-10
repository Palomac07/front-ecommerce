import { beforeEach, describe, expect, it, vi } from 'vitest'
import { respuestaJson, respuestaVacia } from '../test/respuestas.js'
import { API_URL, configurarSesionExpirada, pedirApi } from './api.js'

describe('pedirApi', () => {
  let fetchFalso
  let alExpirar

  beforeEach(() => {
    fetchFalso = vi.fn()
    vi.stubGlobal('fetch', fetchFalso)
    alExpirar = vi.fn()
    configurarSesionExpirada(alExpirar)
  })

  it('devuelve el cuerpo JSON de una respuesta ok', async () => {
    fetchFalso.mockResolvedValue(respuestaJson(200, [{ id: 1 }]))

    await expect(pedirApi('/api/productos')).resolves.toEqual([{ id: 1 }])
  })

  it('manda la cookie de sesion y JSON aunque se pasen otros headers', async () => {
    fetchFalso.mockResolvedValue(respuestaJson(200, {}))

    await pedirApi('/api/carrito/items', {
      method: 'POST',
      body: '{}',
      headers: { 'X-Prueba': '1' },
    })

    expect(fetchFalso).toHaveBeenCalledWith(`${API_URL}/api/carrito/items`, expect.objectContaining({
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-Prueba': '1' },
    }))
  })

  it('devuelve null si el back responde 204 sin cuerpo', async () => {
    fetchFalso.mockResolvedValue(respuestaVacia(204))

    await expect(pedirApi('/api/carrito/items', { method: 'DELETE' })).resolves.toBeNull()
  })

  it('lanza el mensaje del back con el status HTTP', async () => {
    fetchFalso.mockResolvedValue(respuestaJson(409, { error: 'Stock insuficiente', status: 409 }))

    await expect(pedirApi('/api/carrito/items')).rejects.toMatchObject({
      message: 'Stock insuficiente',
      status: 409,
    })
  })

  it('si el error no viene en JSON usa un mensaje generico', async () => {
    fetchFalso.mockResolvedValue(new Response('<html>caido</html>', { status: 502 }))

    await expect(pedirApi('/api/productos')).rejects.toMatchObject({ message: 'Error 502', status: 502 })
  })

  it('si el back esta apagado avisa que no hay conexion', async () => {
    fetchFalso.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(pedirApi('/api/productos')).rejects.toThrow('No se pudo conectar con el servidor')
  })

  it('un 401 en una ruta protegida avisa que la sesion vencio', async () => {
    fetchFalso.mockResolvedValue(respuestaJson(401, { error: 'No autenticado' }))

    await expect(pedirApi('/api/carrito')).rejects.toMatchObject({ status: 401 })
    expect(alExpirar).toHaveBeenCalledTimes(1)
  })

  it.each(['/api/auth/login', '/api/usuarios/me'])('un 401 en %s no es sesion vencida', async (ruta) => {
    fetchFalso.mockResolvedValue(respuestaJson(401, { error: 'Email o contraseña incorrectos' }))

    await expect(pedirApi(ruta)).rejects.toMatchObject({ status: 401 })
    expect(alExpirar).not.toHaveBeenCalled()
  })
})
