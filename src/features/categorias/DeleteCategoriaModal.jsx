import { useModal } from '../../hooks/useModal.js'

export default function DeleteCategoriaModal({
  categoria,
  eliminando = false,
  onConfirmar,
  onCancelar
}) {
  // Escape cierra (salvo mientras se esta eliminando) y el foco arranca en "Cancelar".
  const cancelarRef = useModal(Boolean(categoria), () => {
    if (!eliminando) onCancelar()
  })

  if (!categoria) return null

  return (
    <div className="categorias-modal-fondo">
      <div
        className="categorias-modal-contenido"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-eliminar-categoria"
      >
        <h2 id="titulo-eliminar-categoria">Eliminar categoría</h2>

        <p>
          ¿Seguro que querés eliminar la categoría
          <strong> {categoria.nombre}</strong>?
        </p>

        <p className="categorias-modal-advertencia">
          Solo se puede eliminar si no tiene productos. Esta acción no se
          puede deshacer.
        </p>

        <div className="categorias-modal-acciones">
          <button
            type="button"
            ref={cancelarRef}
            className="btn btn-secundario"
            onClick={onCancelar}
          >
            Cancelar
          </button>

          <button
            type="button"
            className="categorias-btn-accion categorias-btn-eliminar"
            onClick={onConfirmar}
            disabled={eliminando}
          >
            {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
          </button>
        </div>
      </div>
    </div>
  )
}
