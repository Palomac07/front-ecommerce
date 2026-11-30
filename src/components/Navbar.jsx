import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { cerrarSesion, obtenerSesion } from '../features/auth/sesion.js'
import CartIcon from './CartIcon.jsx'

export default function Navbar() {
  const navigate = useNavigate()

  // La sesion se lee en cada render. useLocation hace que el Navbar se vuelva
  // a dibujar en cada cambio de pantalla, asi que despues del login (que
  // navega al inicio) ya muestra el nombre del usuario.
  useLocation()
  const sesion = obtenerSesion()
  const esVendedor = sesion?.usuario.rol === 'VENDEDOR'

  function handleSalir() {
    cerrarSesion()
    navigate('/')
  }

  return (
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="logo">
            Grupo6<span>Market</span>
          </Link>

          <nav className="nav-links" aria-label="Navegación principal">
            <NavLink to="/buscar">Buscar</NavLink>
            {/* Pantallas de administracion: solo para el VENDEDOR */}
            {esVendedor && <NavLink to="/categorias">Categorías</NavLink>}
            {esVendedor && <NavLink to="/mis-productos">Mis productos</NavLink>}
          </nav>

          <div className="nav-acciones">
            {sesion ? (
              <>
                <NavLink to="/login" className="btn-texto">
                  {sesion.usuario.nombre}
                </NavLink>
                <button type="button" className="btn-texto" onClick={handleSalir}>
                  Salir
                </button>
              </>
            ) : (
              <NavLink to="/login" className="btn-texto">
                Ingresar
              </NavLink>
            )}
            <CartIcon />
          </div>
        </div>
      </header>
  )
}
