// URL del back: sale de .env (VITE_API_URL); si no esta, la de desarrollo.
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

// Que hacer ante un 401 (la sesion vencio). Lo configura main.jsx.
let alExpirarSesion = () => {}
export function configurarSesionExpirada(callback) {
  alExpirarSesion = callback
}

// En estas rutas un 401 no es "sesion vencida": es credencial incorrecta
// (login) o simplemente que no hay nadie logueado (me).
const RUTAS_SIN_AVISO_401 = ['/api/auth/login', '/api/usuarios/me']

/**
 * Unico acceso al back. Devuelve el cuerpo de la respuesta (null si es 204) o
 * lanza un Error con el mensaje del back y el status HTTP.
 *
 *   await pedirApi('/api/carrito/items', { method: 'POST', body: JSON.stringify(datos) })
 *
 * El token viaja en una cookie HttpOnly que el navegador manda solo:
 * credentials: 'include' hace que la mande aunque el back este en otro puerto.
 */
export async function pedirApi(ruta, opciones = {}) {
  let respuesta
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...opciones.headers,
      },
    })
  } catch {
    // fetch solo rechaza si no hubo respuesta (back apagado o sin red).
    throw new Error('No se pudo conectar con el servidor')
  }

  // fetch no rechaza con 4xx/5xx: hay que mirar response.ok.
  if (!respuesta.ok) {
    if (respuesta.status === 401 && !RUTAS_SIN_AVISO_401.includes(ruta)) {
      alExpirarSesion()
    }
    let mensaje = `Error ${respuesta.status}`
    try {
      const cuerpo = await respuesta.json()
      if (cuerpo?.error) mensaje = cuerpo.error
    } catch {
      // El error no vino en JSON: queda el mensaje generico.
    }
    const error = new Error(mensaje)
    error.status = respuesta.status
    throw error
  }

  if (respuesta.status === 204) return null
  return respuesta.json()
}
