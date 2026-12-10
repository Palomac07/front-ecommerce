import { useEffect, useRef } from 'react'

/**
 * Teclado de un modal: Escape lo cierra y el foco arranca en el boton del ref
 * (y vuelve a donde estaba al cerrarse).
 *
 *   const cancelarRef = useModal(abierto, onCancelar)
 */
export function useModal(abierto, onCerrar) {
  const botonInicialRef = useRef(null)
  const onCerrarRef = useRef(onCerrar)
  useEffect(() => {
    onCerrarRef.current = onCerrar
  })

  useEffect(() => {
    if (!abierto) return
    const focoAnterior = document.activeElement
    botonInicialRef.current?.focus()

    function alPresionarTecla(event) {
      if (event.key === 'Escape') onCerrarRef.current?.()
    }
    document.addEventListener('keydown', alPresionarTecla)

    return () => {
      document.removeEventListener('keydown', alPresionarTecla)
      focoAnterior?.focus?.()
    }
  }, [abierto])

  return botonInicialRef
}
