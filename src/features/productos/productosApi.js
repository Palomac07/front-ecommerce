import { pedirApi } from '../../services/api.js'

/**
 * Alta, edicion y baja de productos (ProductoController, /api/productos) y
 * alta de imagenes (ImagenProductoController, /api/productos/{id}/imagenes).
 *
 * Requieren token de un usuario VENDEDOR, y el back ademas controla que solo
 * el vendedor que publico el producto pueda modificarlo o borrarlo.
 */

/** GET /api/productos/{id} -> ProductoDetalleResponse (trae descripcion e imagenes) */
export async function obtenerProducto(id) {
  return pedirApi(`/api/productos/${id}`)
}

/**
 * ProductoRequest: solo los campos que acepta el back. Las imagenes no van
 * aca: se cargan aparte con agregarImagen.
 */
function cuerpoProducto({ nombre, descripcion, precio, stock, categoriaId }) {
  return JSON.stringify({ nombre, descripcion, precio, stock, categoriaId })
}

/** POST /api/productos con ProductoRequest -> 201 ProductoDetalleResponse */
export async function crearProducto(datos) {
  return pedirApi('/api/productos', { method: 'POST', body: cuerpoProducto(datos) })
}

/** PUT /api/productos/{id} con ProductoRequest -> ProductoDetalleResponse */
export async function actualizarProducto(id, datos) {
  return pedirApi(`/api/productos/${id}`, { method: 'PUT', body: cuerpoProducto(datos) })
}

/** DELETE /api/productos/{id} -> 204 sin cuerpo (sus imagenes se borran con el) */
export async function eliminarProducto(id) {
  return pedirApi(`/api/productos/${id}`, { method: 'DELETE' })
}

/**
 * POST /api/productos/{id}/imagenes con ImagenProductoRequest { url, orden }
 * -> 201 ImagenProductoResponse
 *
 * El back guarda la URL de la imagen, no el archivo. La de menor orden es la
 * imagen principal.
 */
export async function agregarImagen(productoId, { url, orden }) {
  return pedirApi(`/api/productos/${productoId}/imagenes`, {
    method: 'POST',
    body: JSON.stringify({ url, orden }),
  })
}
