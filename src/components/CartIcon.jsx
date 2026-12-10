import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import { selectEstaLogueado } from '../features/auth/sesionSlice.js'
import { cargarCarrito, selectCantidadCarrito, selectEstadoCarrito } from '../features/carrito/carritoSlice.js'

export default function CartIcon() {
    const dispatch = useDispatch()
    const estaLogueado = useSelector(selectEstaLogueado)
    const estado = useSelector(selectEstadoCarrito)
    const cantidad = useSelector(selectCantidadCarrito)

    // Con sesion, se pide el carrito una vez para mostrar el contador.
    useEffect(() => {
        if (estaLogueado && estado === 'inactivo') dispatch(cargarCarrito())
    }, [dispatch, estaLogueado, estado])

    return (
        <NavLink
            to="/carrito"
            className="btn-carrito"
            aria-label={cantidad > 0 ? `Carrito, ${cantidad} productos` : 'Carrito'}
        >
            <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
                focusable="false"
                style={{ verticalAlign: 'middle', marginRight: 6 }}
            >
                <path d="M3 3h2l3 12h10l3-9H6" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
            </svg>
            Carrito
            {cantidad > 0 && <span className="btn-carrito-contador">{cantidad}</span>}
        </NavLink>
    )
}
