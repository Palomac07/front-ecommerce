import { Navigate } from 'react-router-dom'
import { obtenerSesion } from '../features/auth/sesion.js'

/**
 * Ruta protegida: muestra children solo si hay sesion y el usuario es
 * VENDEDOR. Si no, redirige al inicio.
 *
 *   <Route path="mis-productos" element={<RutaVendedor><MisProductos /></RutaVendedor>} />
 *
 * Esto solo oculta pantallas en el front: la seguridad real esta en el back,
 * que responde 403 si un CLIENTE intenta crear, editar o borrar.
 */
export default function RutaVendedor({ children }) {
  const sesion = obtenerSesion()

  if (sesion?.usuario.rol !== 'VENDEDOR') {
    // replace: con "Atras" no se vuelve a la pagina prohibida.
    return <Navigate to="/" replace />
  }
  return children
}
