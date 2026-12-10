// Input con etiqueta, ayuda y error. aria-describedby hace que un lector de
// pantalla anuncie el error al entrar al campo.
export default function CampoFormulario({ id, etiqueta, error, ayuda, ...props }) {
  const idError = `${id}-error`
  const idAyuda = `${id}-ayuda`

  const mostrarAyuda = ayuda && !error
  const describedBy = error ? idError : mostrarAyuda ? idAyuda : undefined

  return (
    <div className="auth-campo">
      <label htmlFor={id}>{etiqueta}</label>

      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        {...props}
      />

      {mostrarAyuda && <small id={idAyuda} className="auth-ayuda">{ayuda}</small>}
      {error && <small id={idError} className="auth-error-campo">{error}</small>}
    </div>
  )
}
