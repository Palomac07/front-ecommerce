import { pedirApi } from '../../services/api.js'

/**
 * Acceso al back para el carrito (CarritoController, /api/carrito).
 *
 * El back identifica al usuario por el token, por eso ninguna ruta lleva el id
 * del usuario: pedirApi agrega el header Authorization en cada llamada.
 *
 * Todas devuelven una promesa con el DTO del back (CarritoDTO o
 * CheckoutResponse) o se rechazan con el mensaje de error del back.
 */

/**
 * GET /api/carrito -> CarritoDTO
 *
 * Si el usuario todavia no tiene carrito, el back responde 404. En ese caso se
 * crea con POST /api/carrito (201, carrito vacio) y se devuelve ese.
 *
 * Si dos pedidos lo crean a la vez (StrictMode corre los efectos dos veces),
 * el segundo POST falla porque el carrito ya existe: 400 (CarritoYaExisteException)
 * o 409 si los dos pasaron el chequeo juntos y choco la constraint unica de la
 * base. En ese caso el carrito ya esta creado y se vuelve a pedir el GET.
 */
export async function obtenerCarrito() {
  try {
    return await pedirApi('/api/carrito')
  } catch (error) {
    if (error.status !== 404) throw error
  }

  try {
    return await pedirApi('/api/carrito', { method: 'POST' })
  } catch (error) {
    if (error.status !== 400 && error.status !== 409) throw error
    return pedirApi('/api/carrito')
  }
}

/**
 * POST /api/carrito/items con { productoId, cantidad } -> CarritoDTO
 *
 * Si el producto ya esta en el carrito, el back suma la cantidad. Antes se
 * llama a obtenerCarrito para que el carrito exista (si no, el back da 404).
 */
export async function agregarItem(productoId, cantidad) {
  await obtenerCarrito()
  return pedirApi('/api/carrito/items', {
    method: 'POST',
    body: JSON.stringify({ productoId, cantidad }),
  })
}

/** PUT /api/carrito/items/{productoId} con { cantidad } -> CarritoDTO */
export async function cambiarCantidad(productoId, cantidad) {
  return pedirApi(`/api/carrito/items/${productoId}`, {
    method: 'PUT',
    body: JSON.stringify({ cantidad }),
  })
}

/** DELETE /api/carrito/items/{productoId} -> CarritoDTO sin ese item */
export async function quitarItem(productoId) {
  return pedirApi(`/api/carrito/items/${productoId}`, { method: 'DELETE' })
}

/** DELETE /api/carrito/items -> 204 sin cuerpo (devuelve null) */
export async function vaciar() {
  return pedirApi('/api/carrito/items', { method: 'DELETE' })
}

/**
 * POST /api/carrito/checkout -> CheckoutResponse
 *
 * El back valida el stock, lo descuenta y vacia el carrito.
 */
export async function checkout() {
  return pedirApi('/api/carrito/checkout', { method: 'POST' })
}
