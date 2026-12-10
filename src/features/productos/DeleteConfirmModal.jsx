import { useModal } from '../../hooks/useModal.js'

export default function DeleteConfirmModal({
  producto,
  eliminando = false,
  onConfirmar,
  onCancelar
}) {
  // Escape cierra (salvo mientras se esta eliminando) y el foco arranca en "Cancelar".
  const cancelarRef = useModal(Boolean(producto), () => {
    if (!eliminando) onCancelar()
  })

  if (!producto) return null

  return (
    <div className="modal-fondo">
      <div
        className="modal-contenido"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-eliminar"
      >
        <h2 id="titulo-eliminar">Eliminar producto</h2>

        <p>
          ¿Seguro que querés eliminar
          <strong> {producto.nombre}</strong>?
        </p>

        <p className="modal-advertencia">
          Esta acción no se puede deshacer.
        </p>

        <div className="modal-acciones">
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
            className="btn-accion btn-eliminar"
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
