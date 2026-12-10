
import { useEffect, useRef, useState } from 'react'
import FormField from './FormField'
import ImageUploader from './ImageUploader'
import ImageOrderList from './ImageOrderList'
import ImagenProducto from '../../components/ImagenProducto.jsx'

// Alta y edicion. Al editar, productoInicial es el detalle que devuelve el back.
export default function ProductForm({
  productoInicial = null,
  categorias = [],
  guardando = false,
  onGuardar,
  onCancelar
}) {
  // El detalle trae categoriaNombre; el back pide categoriaId.
  const categoriaInicial = categorias.find(
    (categoria) => categoria.nombre === productoInicial?.categoriaNombre
  )

  const [formulario, setFormulario] = useState({
    nombre: productoInicial?.nombre ?? '',
    descripcion: productoInicial?.descripcion ?? '',
    precio: productoInicial?.precio ?? '',
    stock: productoInicial?.stock ?? '',
    categoriaId: categoriaInicial?.id ?? ''
  })

  const [errores, setErrores] = useState({})
  // Las nuevas se suben al guardar. Las guardadas que se quitan tambien se
  // borran recien al guardar: si se cancela, no se pierde nada.
  const [imagenes, setImagenes] = useState([])
  const [idsAQuitar, setIdsAQuitar] = useState([])
  const imagenesGuardadas = (productoInicial?.imagenes ?? []).filter(
    (imagen) => !idsAQuitar.includes(imagen.id)
  )

  const esEdicion = Boolean(productoInicial)

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }))

    setErrores((anterior) => ({
      ...anterior,
      [name]: ''
    }))
  }

  const validarFormulario = () => {
    const nuevosErrores = {}

    if (!formulario.nombre.trim()) {
      nuevosErrores.nombre = 'El nombre es obligatorio.'
    } else if (formulario.nombre.trim().length > 100) {
      nuevosErrores.nombre = 'El nombre no puede superar los 100 caracteres.'
    }

    if (!formulario.descripcion.trim()) {
      nuevosErrores.descripcion = 'La descripción es obligatoria.'
    } else if (formulario.descripcion.trim().length > 1000) {
      nuevosErrores.descripcion = 'La descripción no puede superar los 1000 caracteres.'
    }

    if (
      formulario.precio === '' ||
      !Number.isFinite(Number(formulario.precio)) ||
      Number(formulario.precio) <= 0
    ) {
      nuevosErrores.precio = 'Ingresá un precio mayor a cero.'
    } else if (!/^\d{1,10}(\.\d{1,2})?$/.test(String(formulario.precio))) {
      nuevosErrores.precio = 'El precio admite hasta 10 cifras enteras y 2 decimales.'
    }

    if (
      formulario.stock === '' ||
      !Number.isInteger(Number(formulario.stock)) ||
      Number(formulario.stock) < 0
    ) {
      nuevosErrores.stock =
        'El stock debe ser un número entero positivo o cero.'
    }

    if (!formulario.categoriaId) {
      nuevosErrores.categoriaId = 'Seleccioná una categoría.'
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!validarFormulario()) return

    onGuardar({
      ...formulario,
      precio: Number(formulario.precio),
      stock: Number(formulario.stock),
      categoriaId: Number(formulario.categoriaId),
      imagenes,
      imagenesAQuitar: idsAQuitar
    })
  }

  // Esta debajo de la tabla: al abrirse baja hasta aca y enfoca el primer campo.
  const formularioRef = useRef(null)
  useEffect(() => {
    const formulario = formularioRef.current
    if (!formulario) return
    formulario.scrollIntoView({ behavior: 'smooth', block: 'start' })
    formulario.querySelector('input, textarea, select')?.focus({ preventScroll: true })
  }, [])

  // noValidate: los errores los muestra validarFormulario, con los mismos limites que el back.
  return (
    <form ref={formularioRef} className="producto-formulario" onSubmit={handleSubmit} noValidate>
      <h2>{esEdicion ? 'Editar producto' : 'Nuevo producto'}</h2>

      <FormField
        label="Nombre"
        name="nombre"
        value={formulario.nombre}
        onChange={handleChange}
        error={errores.nombre}
        required
        placeholder="Ej: Samsung Galaxy A34"
      />

      <FormField
        label="Descripción"
        name="descripcion"
        error={errores.descripcion}
        required
      >
        <textarea
          id="producto-descripcion"
          name="descripcion"
          value={formulario.descripcion}
          onChange={handleChange}
          rows={4}
          placeholder="Describí las características del producto"
          required
          aria-invalid={Boolean(errores.descripcion)}
        />
      </FormField>

      <div className="producto-form-fila">
        <FormField
          label="Precio"
          name="precio"
          type="number"
          value={formulario.precio}
          onChange={handleChange}
          error={errores.precio}
          min="0.01"
          step="0.01"
          required
        />

        <FormField
          label="Stock"
          name="stock"
          type="number"
          value={formulario.stock}
          onChange={handleChange}
          error={errores.stock}
          min="0"
          step="1"
          required
        />
      </div>

      <FormField
        label="Categoría"
        name="categoriaId"
        error={errores.categoriaId}
        required
      >
        <select
          id="producto-categoriaId"
          name="categoriaId"
          value={formulario.categoriaId}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errores.categoriaId)}
        >
          <option value="">Seleccionar categoría</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </option>
          ))}
        </select>
      </FormField>

      <div className="producto-form-imagenes">
        {imagenesGuardadas.length > 0 && (
          <div className="image-order-list">
            <h3>Imágenes guardadas</h3>
            <p>Las nuevas se agregan después de estas. Lo que quites se borra al guardar.</p>
            <div className="image-order-grid">
              {imagenesGuardadas.map((imagen, indice) => (
                <div className="image-order-item" key={imagen.id}>
                  <ImagenProducto
                    src={imagen.url}
                    alt={`Imagen ${indice + 1} del producto`}
                    reemplazo={<span className="imagen-rota">No se pudo cargar esta URL</span>}
                  />
                  <div className="image-order-info">
                    <span>{indice === 0 ? 'Imagen principal' : `Imagen ${indice + 1}`}</span>
                  </div>
                  <div className="image-order-actions">
                    <button
                      type="button"
                      className="btn-quitar-imagen"
                      onClick={() => setIdsAQuitar((anteriores) => [...anteriores, imagen.id])}
                      aria-label={`Quitar imagen ${indice + 1}`}
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <ImageUploader
          imagenes={imagenes}
          maxImagenes={Math.max(0, 5 - imagenesGuardadas.length)}
          onImagenesChange={setImagenes}
        />

        <ImageOrderList
          imagenes={imagenes}
          onImagenesChange={setImagenes}
        />
      </div>

      <div className="producto-form-botones">
        <button
          type="button"
          className="btn btn-secundario"
          onClick={onCancelar}
        >
          Cancelar
        </button>

        <button type="submit" className="btn" disabled={guardando}>
          {guardando
            ? 'Guardando...'
            : esEdicion ? 'Guardar cambios' : 'Publicar producto'}
        </button>
      </div>
    </form>
  )
}
