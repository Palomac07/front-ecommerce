import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useApi } from '../../hooks/useApi.js'
import { actualizarCategoria, crearCategoria, eliminarCategoria } from './categoriasApi.js'
import CategoriasTable from './CategoriasTable'
import CategoriaForm from './CategoriaForm'
import CategoriaDetalle from './CategoriaDetalle'
import DeleteCategoriaModal from './DeleteCategoriaModal'
import './categorias.css'

export default function Categorias() {
  const { id } = useParams()
  const navigate = useNavigate()

  // GET /api/categorias. recargar() la vuelve a pedir despues de cada cambio.
  const { data, loading, error, recargar } = useApi('/api/categorias')

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null)
  const [categoriaAEliminar, setCategoriaAEliminar] = useState(null)
  const [mensaje, setMensaje] = useState('')
  // Mensaje de error del back (nombre repetido, 403, categoria con productos...)
  const [errorAccion, setErrorAccion] = useState('')
  const [guardando, setGuardando] = useState(false)

  const categoriasMostradas = data ?? []

  // GET /api/categorias/{id}
  const obtenerCategoria = (idCategoria) =>
    categoriasMostradas.find(
      (categoria) => categoria.id === Number(idCategoria)
    ) ?? null

  const categoriaDetalle = id ? obtenerCategoria(id) : null
  const detalleNoEncontrado =
    Boolean(id) && !loading && !error && !categoriaDetalle

  const handleNuevaCategoria = () => {
    setCategoriaSeleccionada(null)
    setMostrarFormulario(true)
    setMensaje('')
    setErrorAccion('')
    if (id) navigate('/categorias')
  }

  const handleVer = (idCategoria) => {
    setMostrarFormulario(false)
    setCategoriaSeleccionada(null)
    setMensaje('')
    setErrorAccion('')
    navigate(`/categorias/${idCategoria}`)
  }

  const handleEditar = (idCategoria) => {
    setCategoriaSeleccionada(obtenerCategoria(idCategoria))
    setMostrarFormulario(true)
    setMensaje('')
    setErrorAccion('')
    if (id) navigate('/categorias')
  }

  const handleCancelarFormulario = () => {
    setMostrarFormulario(false)
    setCategoriaSeleccionada(null)
  }

  const handleGuardarCategoria = async (datos) => {
    setGuardando(true)
    setMensaje('')
    setErrorAccion('')
    try {
      if (categoriaSeleccionada) {
        // PUT /api/categorias/{id}
        await actualizarCategoria(categoriaSeleccionada.id, datos)
        setMensaje(`Categoría "${datos.nombre}" actualizada correctamente.`)
      } else {
        // POST /api/categorias
        await crearCategoria(datos)
        setMensaje(`Categoría "${datos.nombre}" creada correctamente.`)
      }
      setMostrarFormulario(false)
      setCategoriaSeleccionada(null)
      recargar()
    } catch (err) {
      // El formulario queda abierto para que se pueda corregir.
      setErrorAccion(err.message)
    } finally {
      setGuardando(false)
    }
  }

  const handleConfirmarEliminar = async () => {
    if (!categoriaAEliminar) return
    const categoria = categoriaAEliminar

    setGuardando(true)
    setMensaje('')
    setErrorAccion('')
    try {
      // DELETE /api/categorias/{id}
      await eliminarCategoria(categoria.id)

      if (categoriaDetalle?.id === categoria.id) {
        navigate('/categorias')
      }
      if (categoriaSeleccionada?.id === categoria.id) {
        handleCancelarFormulario()
      }

      setMensaje(`Categoría "${categoria.nombre}" eliminada correctamente.`)
      recargar()
    } catch (err) {
      // Por ejemplo: "No se puede eliminar una categoría que tiene productos"
      setErrorAccion(err.message)
    } finally {
      setGuardando(false)
      setCategoriaAEliminar(null)
    }
  }

  return (
    <section className="categorias">
      <header className="categorias-encabezado">
        <div>
          <h1>Categorías</h1>
          <p>Administrá las categorías del catálogo.</p>
        </div>

        <button
          type="button"
          className="btn"
          onClick={handleNuevaCategoria}
        >
          + Agregar categoría
        </button>
      </header>

      {mensaje && (
        <p className="categorias-mensaje" role="status">
          {mensaje}
        </p>
      )}

      {errorAccion && (
        <p className="categorias-mensaje categorias-mensaje--error" role="alert">
          {errorAccion}
        </p>
      )}

      {mostrarFormulario && (
        <CategoriaForm
          key={categoriaSeleccionada?.id ?? 'nueva'}
          categoriaInicial={categoriaSeleccionada}
          categoriasExistentes={categoriasMostradas}
          guardando={guardando}
          onGuardar={handleGuardarCategoria}
          onCancelar={handleCancelarFormulario}
        />
      )}

      <CategoriaDetalle
        categoria={categoriaDetalle}
        onEditar={handleEditar}
        onCerrar={() => navigate('/categorias')}
      />

      {detalleNoEncontrado && (
        <div className="categoria-no-encontrada" role="alert">
          <h2>No se encontró la categoría</h2>
          <p>La categoría con ID {id} no existe o fue eliminada.</p>
          <Link to="/categorias" className="btn btn-secundario">
            Volver al listado
          </Link>
        </div>
      )}

      {loading && (
        <p className="estado-carga">Cargando categorías...</p>
      )}

      {error && (
        <p className="estado-error">Error: {error}</p>
      )}

      {!loading && !error && Array.isArray(data) && (
        <div className="categorias-contenido">
          <h2>Listado de categorías</h2>

          <p>
            Hay {categoriasMostradas.length}{' '}
            {categoriasMostradas.length === 1 ? 'categoría cargada' : 'categorías cargadas'}.
          </p>

          <CategoriasTable
            categorias={categoriasMostradas}
            onVer={handleVer}
            onEditar={handleEditar}
            onEliminar={setCategoriaAEliminar}
          />
        </div>
      )}

      <DeleteCategoriaModal
        categoria={categoriaAEliminar}
        eliminando={guardando}
        onConfirmar={handleConfirmarEliminar}
        onCancelar={() => setCategoriaAEliminar(null)}
      />
    </section>
  )
}
