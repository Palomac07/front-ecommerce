import { pedirApi } from '../../services/api.js'

// El back saca el usuario de la cookie: ninguna ruta lleva su id.

// Si todavia no tiene carrito (404), se crea. Si dos pedidos lo crean a la vez
// (StrictMode corre los efectos dos veces), el segundo falla con 400/409 porque
// ya existe, y se vuelve a pedir.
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

// Si el producto ya estaba, el back suma la cantidad. Si no hay carrito, lo crea.
export function agregarItem(productoId, cantidad) {
  return pedirApi('/api/carrito/items', {
    method: 'POST',
    body: JSON.stringify({ productoId, cantidad }),
  })
}

export function cambiarCantidad(productoId, cantidad) {
  return pedirApi(`/api/carrito/items/${productoId}`, {
    method: 'PUT',
    body: JSON.stringify({ cantidad }),
  })
}

export function quitarItem(productoId) {
  return pedirApi(`/api/carrito/items/${productoId}`, { method: 'DELETE' })
}

// Responde 204 sin cuerpo.
export function vaciar() {
  return pedirApi('/api/carrito/items', { method: 'DELETE' })
}

// El back valida y descuenta el stock y vacia el carrito, todo o nada.
export function checkout() {
  return pedirApi('/api/carrito/checkout', { method: 'POST' })
}
