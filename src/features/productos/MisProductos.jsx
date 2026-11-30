import { useState } from 'react'
import { useApi } from '../../hooks/useApi.js'
import MyListingsTable from './MyListingsTable'
import DeleteConfirmModal from './DeleteConfirmModal'
import ProductForm from './ProductForm'
import {
  actualizarProducto,
  agregarImagen,
  crearProducto,
  eliminarProducto,
  obtenerProducto
} from './productosApi.js'
import './productos.css'

/**
 * Mis productos: alta, edicion y baja contra la API real.
 * Despues de cada operacion se vuelve a pedir la lista al back (recargar).
 */
export default function MisProductos() {
  // GET /api/productos y GET /api/categorias (para el select del formulario)
  const { data, loading, error, recargar } = useApi('/api/productos')
  const { data: categorias } = useApi('/api/categorias')

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  // Al editar: el ProductoDetalleResponse (el listado no trae la descripcion).
  const [productoSeleccionado, setProductoSeleccionado] = useState(null)
  const [productoAEliminar, setProductoAEliminar] = useState(null)
  const [mensaje, setMensaje] = useState('')
  // Mensaje de error del back (403, datos invalidos, producto en un carrito...)
  const [errorAccion, setErrorAccion] = useState('')
  const [guardando, setGuardando] = useState(false)

  const productosMostrados = data ?? []

  const limpiarMensajes = () => {
    setMensaje('')
    setErrorAccion('')
  }

  const handleNuevoProducto = () => {
    setProductoSeleccionado(null)
    setMostrarFormulario(true)
    limpiarMensajes()
  }

  const handleEditar = async (producto) => {
    limpiarMensajes()
    setMostrarFormulario(false)
    try {
      // GET /api/productos/{id}: trae descripcion e imagenes para el formulario
      const detalle = await obtenerProducto(producto.id)
      setProductoSeleccionado(detalle)
      setMostrarFormulario(true)
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  const handleEliminar = (producto) => {
    setProductoAEliminar(producto)
  }

  const handleCancelarEliminar = () => {
    setProductoAEliminar(null)
  }

  const handleConfirmarEliminar = async () => {
    if (!productoAEliminar) return
    const producto = productoAEliminar

    setGuardando(true)
    limpiarMensajes()
    try {
      // DELETE /api/productos/{id}
      await eliminarProducto(producto.id)
      setMensaje(`Producto "${producto.nombre}" eliminado correctamente.`)
      recargar()
    } catch (err) {
      setErrorAccion(err.message)
    } finally {
      setGuardando(false)
      setProductoAEliminar(null)
    }
  }

  const handleGuardarProducto = async (datos) => {
    const { imagenes = [], ...datosProducto } = datos

    setGuardando(true)
    limpiarMensajes()

    // 1) Guardar el producto (POST o PUT).
    let guardado
    try {
      guardado = productoSeleccionado
        ? await actualizarProducto(productoSeleccionado.id, datosProducto)
        : await crearProducto(datosProducto)
    } catch (err) {
      // No se guardo nada: el formulario queda abierto para corregir.
      setErrorAccion(err.message)
      setGuardando(false)
      return
    }

    // 2) Agregar las imagenes nuevas, una por una y en orden, despues de
    //    las que ya tenia. La de menor orden es la principal.
    try {
      const yaGuardadas = guardado.imagenes?.length ?? 0
      for (let i = 0; i < imagenes.length; i++) {
        await agregarImagen(guardado.id, {
          url: imagenes[i].url,
          orden: yaGuardadas + i + 1
        })
      }
      setMensaje(
        productoSeleccionado
          ? 'Producto actualizado correctamente.'
          : 'Producto agregado correctamente.'
      )
    } catch (err) {
      // El producto ya existe en el back: se avisa y no se reintenta.
      setErrorAccion(`El producto se guardó, pero falló una imagen: ${err.message}`)
    }

    setMostrarFormulario(false)
    setProductoSeleccionado(null)
    setGuardando(false)
    recargar()
  }

  const handleCancelarFormulario = () => {
    setMostrarFormulario(false)
    setProductoSeleccionado(null)
  }

  return (
    <section className="mis-productos">
      <header className="productos-encabezado">
        <div>
          <h1>Mis productos</h1>
          <p>Administrá las publicaciones de tu tienda.</p>
        </div>

        <button
          type="button"
          className="btn"
          onClick={handleNuevoProducto}
        >
          + Agregar producto
        </button>
      </header>

      {mensaje && (
        <p className="mensaje-producto" role="status">
          {mensaje}
        </p>
      )}

      {errorAccion && (
        <p className="mensaje-producto mensaje-producto--error" role="alert">
          {errorAccion}
        </p>
      )}

      {loading && (
        <p className="estado-carga">
          Cargando productos...
        </p>
      )}

      {error && (
        <p className="estado-error">
          Error: {error}
        </p>
      )}

      {!loading && !error && Array.isArray(data) && (
        <div className="productos-contenido">
          <h2>Publicaciones disponibles</h2>

          <p>
            Hay {productosMostrados.length} productos
            cargados en el catálogo.
          </p>

          <MyListingsTable
            productos={productosMostrados}
            onEditar={handleEditar}
            onEliminar={handleEliminar}
          />
        </div>
      )}

      {mostrarFormulario && (
        <ProductForm
          key={productoSeleccionado?.id ?? 'nuevo'}
          productoInicial={productoSeleccionado}
          categorias={categorias ?? []}
          guardando={guardando}
          onGuardar={handleGuardarProducto}
          onCancelar={handleCancelarFormulario}
        />
      )}

      <DeleteConfirmModal
        producto={productoAEliminar}
        eliminando={guardando}
        onConfirmar={handleConfirmarEliminar}
        onCancelar={handleCancelarEliminar}
      />
    </section>
  )
}
