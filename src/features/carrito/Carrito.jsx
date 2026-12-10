import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { useApi } from '../../hooks/useApi.js'
import { selectEstaLogueado, selectSesionVerificada } from '../auth/sesionSlice.js'
import {
  agregarAlCarrito,
  cambiarCantidad,
  cargarCarrito,
  finalizarCompra,
  quitarDelCarrito,
  selectCarrito,
  selectErrorCarrito,
  selectEstadoCarrito,
  selectProcesandoCarrito,
  vaciarCarrito,
} from './carritoSlice.js'
import CartItemList from './CartItemList'
import CheckoutButton from './CheckoutButton'
import CheckoutResult from './CheckoutResult'
import OrderSummary from './OrderSummary'
import SuggestedProducts from './SuggestedProducts'
import { elegirSugeridos } from './sugeridos.js'
import './carrito.css'

// El carrito esta en el store (carritoSlice): esta pantalla despacha las
// operaciones y muestra lo que devuelve el back, sin recalcular nada.
export default function Carrito() {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  // Catalogo: stock e imagen de cada item, y los sugeridos.
  const { data: productos, recargar: recargarProductos } = useApi('/api/productos')

  const verificada = useSelector(selectSesionVerificada)
  const estaLogueado = useSelector(selectEstaLogueado)
  const carrito = useSelector(selectCarrito)
  const estado = useSelector(selectEstadoCarrito)
  const error = useSelector(selectErrorCarrito)
  const operando = useSelector(selectProcesandoCarrito)

  const [mensaje, setMensaje] = useState(null)
  const [procesandoCheckout, setProcesandoCheckout] = useState(false)
  const [resultadoCheckout, setResultadoCheckout] = useState(null)

  // Sin sesion (o si vence mientras se esta aca), al login.
  useEffect(() => {
    if (verificada && !estaLogueado) navigate('/login', { replace: true, state: { desde: '/carrito' } })
  }, [verificada, estaLogueado, navigate])

  // Se pide cada vez que se entra, para ver el stock actualizado.
  useEffect(() => {
    if (estaLogueado) dispatch(cargarCarrito())
  }, [dispatch, estaLogueado])

  const handleReintentar = () => dispatch(cargarCarrito())

  // Si falla, muestra el mensaje del back. El 401 lo resuelve el efecto de arriba.
  async function operar(accion, textoOk) {
    if (operando) return
    setMensaje(null)
    try {
      await dispatch(accion).unwrap()
      if (textoOk) setMensaje({ tipo: 'ok', texto: textoOk })
    } catch (err) {
      if (err.status !== 401) setMensaje({ tipo: 'error', texto: err.mensaje })
    }
  }

  const handleCambiarCantidad = (productoId, cantidad) => {
    if (cantidad < 1) return
    // El back valida el stock y responde error si no alcanza.
    operar(cambiarCantidad({ productoId, cantidad }))
  }

  const handleEliminarItem = (productoId) => {
    const eliminado = carrito.items.find((item) => item.productoId === productoId)
    operar(quitarDelCarrito(productoId), `Se quitó "${eliminado?.nombre}" del carrito.`)
  }

  const handleAgregarProducto = (productoId, cantidad) => {
    // Si ya estaba en el carrito, el back suma la cantidad.
    const producto = productos?.find((p) => p.id === productoId)
    operar(
      agregarAlCarrito({ productoId, cantidad }),
      `Agregaste "${producto?.nombre ?? 'el producto'}" al carrito.`,
    )
  }

  const handleVaciarCarrito = () => {
    operar(vaciarCarrito(), 'Vaciaste el carrito.')
  }

  const handleCheckout = async () => {
    if (carrito.items.length === 0 || procesandoCheckout) return
    setResultadoCheckout(null)
    setMensaje(null)
    setProcesandoCheckout(true)
    try {
      const { resultado } = await dispatch(finalizarCompra()).unwrap()
      setResultadoCheckout(resultado)
      // La compra desconto stock: se recarga el catalogo.
      recargarProductos()
    } catch (err) {
      if (err.status !== 401) setMensaje({ tipo: 'error', texto: err.mensaje })
    } finally {
      setProcesandoCheckout(false)
    }
  }

  const cargando = !carrito && (estado === 'cargando' || estado === 'inactivo')

  const sugeridos = carrito && productos ? elegirSugeridos(productos, carrito) : []

  return (
    <section className="carrito">
      <header className="carrito-encabezado">
        <h1>Mi carrito</h1>
        {carrito && (
          <p>
            {carrito.cantidadProductos}{' '}
            {carrito.cantidadProductos === 1 ? 'producto' : 'productos'}
          </p>
        )}
      </header>

      {resultadoCheckout && (
        <CheckoutResult
          resultado={resultadoCheckout}
          onCerrar={() => setResultadoCheckout(null)}
        />
      )}

      {mensaje && (
        <p
          className={`carrito-mensaje carrito-mensaje-${mensaje.tipo}`}
          role={mensaje.tipo === 'error' ? 'alert' : 'status'}
        >
          {mensaje.texto}
        </p>
      )}

      {cargando && <p className="estado-carga">Cargando carrito...</p>}

      {estado === 'error' && (
        <div className="carrito-aviso card" role="alert">
          <h2>No pudimos cargar tu carrito</h2>
          <p className="carrito-texto-error">Error: {error}</p>
          <button type="button" className="btn" onClick={handleReintentar}>
            Reintentar
          </button>
        </div>
      )}

      {carrito && (
        <div className="carrito-grilla">
          <div className="carrito-principal">
            {carrito.items.length > 0 ? (
              <CartItemList
                items={carrito.items}
                productos={productos}
                onCambiarCantidad={handleCambiarCantidad}
                onEliminar={handleEliminarItem}
                onVaciar={handleVaciarCarrito}
              />
            ) : (
              <div className="carrito-aviso card">
                <h2>Tu carrito está vacío</h2>
                <p>Agregá productos para verlos acá.</p>
                <Link to="/" className="btn btn-secundario">
                  Ver productos
                </Link>
              </div>
            )}
          </div>

          <aside className="carrito-lateral">
            <OrderSummary carrito={carrito}>
              <CheckoutButton
                carritoVacio={carrito.items.length === 0}
                procesando={procesandoCheckout}
                onConfirmar={handleCheckout}
              />
            </OrderSummary>
          </aside>
        </div>
      )}

      {carrito && (
        <SuggestedProducts productos={sugeridos} onAgregar={handleAgregarProducto} />
      )}
    </section>
  )
}
