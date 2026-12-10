import { useDispatch, useSelector } from 'react-redux'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { cerrarSesion, selectEsVendedor, selectUsuario } from '../features/auth/sesionSlice.js'
import CartIcon from './CartIcon.jsx'

export default function Navbar() {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const usuario = useSelector(selectUsuario)
  const esVendedor = useSelector(selectEsVendedor)

  async function handleSalir() {
    await dispatch(cerrarSesion())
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
            {usuario ? (
              <>
                <NavLink to="/login" className="btn-texto">
                  {usuario.nombre}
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
