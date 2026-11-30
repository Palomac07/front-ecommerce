import { encabezadoAutorizacion } from '../features/auth/sesion.js'

/**
 * Cliente HTTP para la API real de Spring Boot.
 *
 * Todas las llamadas al back pasan por pedirApi: asi el header JSON, el token
 * y el manejo de errores se escriben una sola vez.
 */

export const API_URL = 'http://localhost:8080'

/**
 * Hace fetch a API_URL + ruta y devuelve el cuerpo ya convertido.
 *
 *   const carrito = await pedirApi('/api/carrito')
 *   await pedirApi('/api/carrito/items', { method: 'POST', body: JSON.stringify(datos) })
 *
 * - Agrega Content-Type: application/json y, si hay sesion, Authorization.
 * - Si el back responde un error (4xx/5xx), lanza un Error con el campo
 *   "error" del ErrorResponse. El Error lleva tambien el status HTTP, para
 *   que quien llama pueda distinguir, por ejemplo, un 404 de un 401.
 * - Si la respuesta es 204 (sin cuerpo), devuelve null.
 */
export async function pedirApi(ruta, opciones = {}) {
  let respuesta
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        ...encabezadoAutorizacion(),
        ...opciones.headers,
      },
    })
  } catch {
    // fetch solo rechaza si no hubo respuesta: back apagado o sin red.
    throw new Error('No se pudo conectar con el servidor')
  }

  // fetch NO rechaza con 4xx/5xx: hay que mirar response.ok a mano.
  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`
    try {
      const cuerpo = await respuesta.json()
      if (cuerpo?.error) mensaje = cuerpo.error
    } catch {
      // El error no vino en JSON: queda el mensaje generico con el status.
    }
    const error = new Error(mensaje)
    error.status = respuesta.status
    throw error
  }

  if (respuesta.status === 204) return null
  return respuesta.json()
}
