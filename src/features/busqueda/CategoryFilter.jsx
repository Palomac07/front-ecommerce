import { useFiltros } from './filtrosContext.js'

export default function CategoryFilter() {
  const { categorias, categoriaId, setCategoriaId } = useFiltros()
  return (
    <div className="busqueda-campo">
      <label htmlFor="busqueda-categoria">Categoría</label>
      <select id="busqueda-categoria" value={categoriaId} onChange={(event) => setCategoriaId(event.target.value)}>
        <option value="">Todas las categorías</option>
        {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>)}
      </select>
    </div>
  )
}
