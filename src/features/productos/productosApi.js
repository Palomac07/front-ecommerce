import { pedirApi } from '../../services/api.js'

// Requieren rol VENDEDOR, y el back controla que el producto sea del que lo pide.

export function obtenerProducto(id) {
  return pedirApi(`/api/productos/${id}`)
}

// Solo los campos de ProductoRequest: las imagenes se cargan aparte.
function cuerpoProducto({ nombre, descripcion, precio, stock, categoriaId }) {
  return JSON.stringify({ nombre, descripcion, precio, stock, categoriaId })
}

export function crearProducto(datos) {
  return pedirApi('/api/productos', { method: 'POST', body: cuerpoProducto(datos) })
}

export function actualizarProducto(id, datos) {
  return pedirApi(`/api/productos/${id}`, { method: 'PUT', body: cuerpoProducto(datos) })
}

// Las imagenes se borran con el producto.
export function eliminarProducto(id) {
  return pedirApi(`/api/productos/${id}`, { method: 'DELETE' })
}

export function quitarImagen(productoId, imagenId) {
  return pedirApi(`/api/productos/${productoId}/imagenes/${imagenId}`, { method: 'DELETE' })
}

// Se guarda la URL, no el archivo. La de menor orden es la principal.
export function agregarImagen(productoId, { url, orden }) {
  return pedirApi(`/api/productos/${productoId}/imagenes`, {
    method: 'POST',
    body: JSON.stringify({ url, orden }),
  })
}
