import { pedirApi } from '../../services/api.js'

/**
 * Alta, edicion y baja de categorias (CategoriaController, /api/categorias).
 *
 * Las tres requieren token de un usuario VENDEDOR: pedirApi agrega el header
 * Authorization. Si el back rechaza la operacion, la promesa se rechaza con su
 * mensaje (por ejemplo "Ya existe una categoría con ese nombre" o un 403).
 */

/** POST /api/categorias con CategoriaRequest { nombre, descripcion } -> 201 CategoriaResponse */
export async function crearCategoria({ nombre, descripcion }) {
  return pedirApi('/api/categorias', {
    method: 'POST',
    body: JSON.stringify({ nombre, descripcion }),
  })
}

/** PUT /api/categorias/{id} con CategoriaRequest -> CategoriaResponse */
export async function actualizarCategoria(id, { nombre, descripcion }) {
  return pedirApi(`/api/categorias/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ nombre, descripcion }),
  })
}

/**
 * DELETE /api/categorias/{id} -> 204 sin cuerpo.
 * El back no deja borrar una categoria que todavia tiene productos.
 */
export async function eliminarCategoria(id) {
  return pedirApi(`/api/categorias/${id}`, { method: 'DELETE' })
}
