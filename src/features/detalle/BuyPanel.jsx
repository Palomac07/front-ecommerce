import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { selectEstaLogueado } from '../auth/sesionSlice.js'
import { agregarAlCarrito, selectCarrito } from '../carrito/carritoSlice.js'
import StockBadge from './StockBadge'
import PriceBlock from './PriceBlock'

export default function BuyPanel({ producto }) {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const estaLogueado = useSelector(selectEstaLogueado)
  const carrito = useSelector(selectCarrito)
  const stock = Number(producto?.stock ?? 0)
  const hayStock = stock > 0
  // Lo que ya esta en el carrito no se puede volver a agregar.
  const enCarrito = carrito?.items.find((item) => item.productoId === producto?.id)?.cantidad ?? 0
  const disponible = Math.max(0, stock - enCarrito)
  const puedeAgregar = disponible > 0
  const [cantidadElegida, setCantidad] = useState(1)
  const cantidad = Math.max(1, Math.min(cantidadElegida, disponible))
  const [mensajeAccion, setMensajeAccion] = useState(null)

  const [agregando, setAgregando] = useState(false)

  // Un solo temporizador para el aviso de exito: si se agrega de nuevo, el
  // anterior no borra el mensaje nuevo. Se limpia al salir de la pantalla.
  const temporizador = useRef(null)
  useEffect(() => () => clearTimeout(temporizador.current), [])

  const decrementar = () => {
    setCantidad(Math.max(1, cantidad - 1))
    setMensajeAccion(null)
  }

  const incrementar = () => {
    setCantidad(Math.min(disponible, cantidad + 1))
    setMensajeAccion(null)
  }

  const handleCambioManual = (e) => {
    const valor = parseInt(e.target.value, 10)
    if (isNaN(valor)) {
      setCantidad(1)
    } else {
      setCantidad(Math.max(1, Math.min(disponible, valor)))
    }
    setMensajeAccion(null)
  }

  // Devuelve true si se agrego. Sin sesion manda al login, que despues vuelve aca.
  const agregar = async () => {
    if (!estaLogueado) {
      navigate('/login', { state: { desde: location.pathname } })
      return false
    }

    setAgregando(true)
    setMensajeAccion(null)
    try {
      await dispatch(agregarAlCarrito({ productoId: producto.id, cantidad })).unwrap()
      return true
    } catch (error) {
      // 401: la sesion vencio.
      if (error.status === 401) {
        navigate('/login', { state: { desde: location.pathname } })
      } else {
        setMensajeAccion({ tipo: 'error', texto: error.mensaje })
      }
      return false
    } finally {
      setAgregando(false)
    }
  }

  const handleAgregarAlCarrito = async () => {
    if (!puedeAgregar || agregando) return
    if (await agregar()) {
      setCantidad(1)
      setMensajeAccion({
        tipo: 'exito',
        texto: `¡Se ${cantidad === 1 ? 'agregó 1 unidad' : `agregaron ${cantidad} unidades`} al carrito!`
      })
      clearTimeout(temporizador.current)
      temporizador.current = setTimeout(() => {
        setMensajeAccion((actual) => (actual?.tipo === 'exito' ? null : actual))
      }, 2500)
    }
  }

  // "Comprar ahora": agrega y va directo al carrito. Si ya estan todas, solo va.
  const handleComprarAhora = async () => {
    if (!hayStock || agregando) return
    if (!puedeAgregar || await agregar()) navigate('/carrito')
  }

  return (
    <div className="buy-panel card">
      <div className="buy-panel__estado">
        <StockBadge stock={stock} />
      </div>

      <PriceBlock precio={producto?.precio} />

      {hayStock && !puedeAgregar && (
        <p className="buy-panel__aviso-carrito" role="status">
          Ya tenés {enCarrito === 1 ? 'la única unidad' : `las ${enCarrito} unidades`} disponibles en el carrito.
        </p>
      )}

      {hayStock && puedeAgregar ? (
        <div className="buy-panel__cantidad-bloque">
          <label htmlFor="selector-cantidad" className="buy-panel__cantidad-label">
            Cantidad:
          </label>
          <div className="buy-panel__control-cantidad">
            <button
              type="button"
              className="buy-panel__btn-cant"
              onClick={decrementar}
              disabled={cantidad <= 1}
              aria-label="Disminuir cantidad"
            >
              −
            </button>
            <input
              id="selector-cantidad"
              type="number"
              className="buy-panel__input-cant"
              min="1"
              max={disponible}
              value={cantidad}
              onChange={handleCambioManual}
            />
            <button
              type="button"
              className="buy-panel__btn-cant"
              onClick={incrementar}
              disabled={cantidad >= disponible}
              aria-label="Aumentar cantidad"
            >
              +
            </button>
            <span className="buy-panel__disponibles-txt">
              ({disponible} {disponible === 1 ? 'disponible' : 'disponibles'}{enCarrito > 0 && `, ${enCarrito} en tu carrito`})
            </span>
          </div>
        </div>
      ) : !hayStock && (
        <div className="buy-panel__sin-stock-aviso">
          <p>Este producto no cuenta con unidades disponibles en este momento.</p>
        </div>
      )}

      <div className="buy-panel__acciones">
        <button
          type="button"
          className="btn buy-panel__btn-comprar"
          disabled={!hayStock || agregando}
          onClick={handleComprarAhora}
        >
          {!hayStock ? 'No disponible' : puedeAgregar ? 'Comprar ahora' : 'Ir al carrito'}
        </button>

        <button
          type="button"
          className={`btn btn-secundario buy-panel__btn-carrito ${agregando ? 'buy-panel__btn-carrito--pulsado' : ''}`}
          disabled={!puedeAgregar || agregando}
          onClick={handleAgregarAlCarrito}
        >
          {agregando ? 'Agregando...' : 'Agregar al carrito'}
        </button>
      </div>

      {mensajeAccion && (
        <div
          className={`buy-panel__mensaje buy-panel__mensaje--${mensajeAccion.tipo}`}
          role={mensajeAccion.tipo === 'error' ? 'alert' : 'status'}
        >
          {mensajeAccion.texto}
        </div>
      )}

      <div className="buy-panel__garantias">
        <div className="buy-panel__garantia-item">
          <span className="buy-panel__icono-garantia" aria-hidden="true">🛒</span>
          <span>Antes de confirmar podés revisar y cambiar las cantidades en el carrito.</span>
        </div>
        <div className="buy-panel__garantia-item">
          <span className="buy-panel__icono-garantia" aria-hidden="true">📦</span>
          <span>El stock se vuelve a validar en el momento de finalizar la compra.</span>
        </div>
      </div>
    </div>
  )
}
