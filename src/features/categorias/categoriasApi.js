import { pedirApi } from '../../services/api.js'

// Requieren rol VENDEDOR. Un nombre repetido da 409.

export function crearCategoria({ nombre, descripcion }) {
  return pedirApi('/api/categorias', {
    method: 'POST',
    body: JSON.stringify({ nombre, descripcion }),
  })
}

export function actualizarCategoria(id, { nombre, descripcion }) {
  return pedirApi(`/api/categorias/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ nombre, descripcion }),
  })
}

// El back no deja borrar una categoria que todavia tiene productos.
export function eliminarCategoria(id) {
  return pedirApi(`/api/categorias/${id}`, { method: 'DELETE' })
}
