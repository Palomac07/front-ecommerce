import { createContext, useContext } from 'react'

// Filtros de la busqueda. Busqueda los guarda con useState y los comparte con
// el Provider; FilterSidebar y sus hijos los leen sin pasarlos por props.
// Es estado chico y de una sola pantalla: alcanza con useContext.
export const FiltrosContext = createContext(null)

export function useFiltros() {
  const filtros = useContext(FiltrosContext)
  if (!filtros) {
    throw new Error('useFiltros se tiene que usar adentro de <FiltrosContext.Provider>')
  }
  return filtros
}
