import './busqueda.css'
import CategoryFilter from './CategoryFilter.jsx'
import PriceFilter from './PriceFilter.jsx'
import { useFiltros } from './filtrosContext.js'

export default function FilterSidebar() {
  // Solo usa limpiarFiltros: lo demas lo leen sus hijos del contexto.
  const { limpiarFiltros } = useFiltros()
  return (
    <aside className="card busqueda-filtros" aria-labelledby="busqueda-filtros-titulo">
      <h2 id="busqueda-filtros-titulo">Filtros</h2>
      <CategoryFilter />
      <PriceFilter />
      <button type="button" className="btn btn-secundario" onClick={limpiarFiltros}>Limpiar filtros</button>
    </aside>
  )
}
