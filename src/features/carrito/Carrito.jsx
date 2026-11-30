import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMockFetch } from '../../hooks/useMockFetch'
import { cerrarSesion, obtenerSesion } from '../auth/sesion.js'
import {
  agregarItem,
  cambiarCantidad,
  checkout,
  obtenerCarrito,
  quitarItem,
  vaciar,
} from './carritoApi.js'
import CartItemList from './CartItemList'
import CheckoutButton from './CheckoutButton'
import CheckoutResult from './CheckoutResult'
import OrderSummary from './OrderSummary'
import SuggestedProducts from './SuggestedProducts'
import './carrito.css'

/**
 * Carrito y checkout — Dueña: Lucia
 *
 * Conectado a la API real (/api/carrito) a traves de carritoApi.js. El back
 * es la fuente de verdad: despues de cada operacion se muestra el CarritoDTO
 * que devuelve, sin recalcular nada en el front.
 *
 * El catalogo (stock, imagenes, sugeridos) sigue saliendo de public/data.
 * Requiere sesion: sin token, el back responde 401 y se manda al login.
 */
export default function Carrito() {
  const navigate = useNavigate()

  // GET /api/productos (todavia de la maqueta): stock e imagen de cada producto
  const { data: productos } = useMockFetch('productos')

  const [carrito, setCarrito] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  // Cambia para volver a disparar la carga inicial (boton "Reintentar").
  const [intento, setIntento] = useState(0)

  // true mientras hay una operacion en curso: evita dobles clics.
  const [operando, setOperando] = useState(false)
  const [mensaje, setMensaje] = useState(null)

  const [procesandoCheckout, setProcesandoCheckout] = useState(false)
  const [resultadoCheckout, setResultadoCheckout] = useState(null)

  /** Token vencido o invalido: se borra la sesion y se va al login. */
  const irAlLogin = () => {
    cerrarSesion()
    navigate('/login', { replace: true })
  }

  // Carga inicial: GET /api/carrito (si no existe, carritoApi lo crea).
  // Depende de navigate e intento: corre al montar y en cada "Reintentar".
  useEffect(() => {
    if (!obtenerSesion()) {
      navigate('/login', { replace: true })
      return
    }

    // Con StrictMode el efecto corre dos veces: la bandera descarta la
    // respuesta de la primera ejecucion.
    let cancelado = false

    async function cargarCarrito() {
      try {
        const datos = await obtenerCarrito()
        if (!cancelado) setCarrito(datos)
      } catch (err) {
        if (cancelado) return
        if (err.status === 401) {
          cerrarSesion()
          navigate('/login', { replace: true })
          return
        }
        setError(err.message)
      } finally {
        if (!cancelado) setCargando(false)
      }
    }

    cargarCarrito()
    return () => { cancelado = true }
  }, [navigate, intento])

  const handleReintentar = () => {
    setCargando(true)
    setError(null)
    setIntento((anterior) => anterior + 1)
  }

  /**
   * Ejecuta una operacion contra el back mostrando "operando" y, si falla,
   * el mensaje de error que mando el back (por ejemplo, falta de stock).
   */
  async function operar(accion, textoOk) {
    if (operando) return
    setOperando(true)
    setMensaje(null)
    try {
      await accion()
      if (textoOk) setMensaje({ tipo: 'ok', texto: textoOk })
    } catch (err) {
      if (err.status === 401) {
        irAlLogin()
        return
      }
      setMensaje({ tipo: 'error', texto: err.message })
    } finally {
      setOperando(false)
    }
  }

  const handleCambiarCantidad = (productoId, cantidad) => {
    if (cantidad < 1) return
    // PUT /api/carrito/items/{productoId}  body { cantidad }
    // El back valida el stock y responde 400 si no alcanza.
    operar(async () => {
      setCarrito(await cambiarCantidad(productoId, cantidad))
    })
  }

  const handleEliminarItem = (productoId) => {
    // DELETE /api/carrito/items/{productoId}
    const eliminado = carrito.items.find((item) => item.productoId === productoId)
    operar(async () => {
      setCarrito(await quitarItem(productoId))
    }, `Se quitó "${eliminado?.nombre}" del carrito.`)
  }

  const handleAgregarProducto = (productoId, cantidad) => {
    // POST /api/carrito/items  body { productoId, cantidad }
    // Si el producto ya esta en el carrito, el back suma la cantidad.
    const producto = productos?.find((p) => p.id === productoId)
    operar(async () => {
      setCarrito(await agregarItem(productoId, cantidad))
    }, `Agregaste "${producto?.nombre ?? 'el producto'}" al carrito.`)
  }

  const handleVaciarCarrito = () => {
    // DELETE /api/carrito/items -> 204 sin cuerpo: se vuelve a pedir el carrito.
    operar(async () => {
      await vaciar()
      setCarrito(await obtenerCarrito())
    }, 'Vaciaste el carrito.')
  }

  const handleCheckout = async () => {
    if (carrito.items.length === 0 || procesandoCheckout) return
    setResultadoCheckout(null)
    setMensaje(null)
    setProcesandoCheckout(true)
    try {
      // POST /api/carrito/checkout: el back descuenta stock y vacia el carrito.
      const resultado = await checkout()
      setResultadoCheckout(resultado)
      setCarrito(await obtenerCarrito())
    } catch (err) {
      if (err.status === 401) {
        irAlLogin()
        return
      }
      setMensaje({ tipo: 'error', texto: err.message })
    } finally {
      setProcesandoCheckout(false)
    }
  }

  const sugeridos = carrito && productos
    ? productos.filter(
        (producto) => !carrito.items.some((item) => item.productoId === producto.id)
      )
    : []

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

      {!cargando && error && (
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
