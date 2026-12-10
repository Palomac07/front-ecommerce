import { useState } from 'react'
import { useApi } from '../../hooks/useApi.js'
import MyListingsTable from './MyListingsTable'
import DeleteConfirmModal from './DeleteConfirmModal'
import ProductForm from './ProductForm'
import {
  actualizarProducto,
  agregarImagen,
  quitarImagen,
  crearProducto,
  eliminarProducto,
  obtenerProducto
} from './productosApi.js'
import './productos.css'

// Alta, edicion y baja. Despues de cada operacion se vuelve a pedir la lista.
export default function MisProductos() {
  const { data, loading, error, recargar } = useApi('/api/productos/mios')
  const { data: categorias } = useApi('/api/categorias')

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  // Al editar se pide el detalle: el listado no trae la descripcion.
  const [productoSeleccionado, setProductoSeleccionado] = useState(null)
  const [productoAEliminar, setProductoAEliminar] = useState(null)
  const [mensaje, setMensaje] = useState('')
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
    const { imagenes = [], imagenesAQuitar = [], ...datosProducto } = datos

    setGuardando(true)
    limpiarMensajes()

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

    // Primero se borran las quitadas; las nuevas van despues de las que quedan.
    try {
      for (const imagenId of imagenesAQuitar) {
        await quitarImagen(guardado.id, imagenId)
      }
      const quedan = (guardado.imagenes ?? []).filter((imagen) => !imagenesAQuitar.includes(imagen.id))
      const ultimoOrden = Math.max(0, ...quedan.map((imagen) => imagen.orden))
      for (let i = 0; i < imagenes.length; i++) {
        await agregarImagen(guardado.id, {
          url: imagenes[i].url,
          orden: ultimoOrden + i + 1
        })
      }
      setMensaje(
        productoSeleccionado
          ? 'Producto actualizado correctamente.'
          : 'Producto agregado correctamente.'
      )
    } catch (err) {
      // El producto ya existe en el back: se avisa y no se reintenta.
      setErrorAccion(`El producto se guardó, pero falló un cambio en las imágenes: ${err.message}`)
    }

    setMostrarFormulario(false)
    setProductoSeleccionado(null)
    setGuardando(false)
    recargar()
    // El aviso esta arriba de la tabla.
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
