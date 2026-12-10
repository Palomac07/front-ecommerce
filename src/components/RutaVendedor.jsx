import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { selectEsVendedor, selectSesionVerificada } from '../features/auth/sesionSlice.js'

// Solo para VENDEDOR. Es comodidad de interfaz: la seguridad real esta en el back (403).
export default function RutaVendedor({ children }) {
  const verificada = useSelector(selectSesionVerificada)
  const esVendedor = useSelector(selectEsVendedor)

  // Despues de un F5 se espera la respuesta del back antes de decidir.
  if (!verificada) {
    return <p className="estado-carga" role="status">Verificando sesión…</p>
  }

  if (!esVendedor) {
    return <Navigate to="/" replace />
  }
  return children
}
