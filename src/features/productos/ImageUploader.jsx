import { useState } from 'react'

const MAX_URL = 500

/**
 * Agrega imagenes por URL. El back (ImagenProductoRequest) guarda la URL de
 * la imagen, no el archivo: por eso no se elige un archivo del disco, que
 * solo existiria en este navegador.
 *
 * Acepta rutas del front (/img/audio.svg) o direcciones web (https://...).
 */
export default function ImageUploader({
  imagenes = [],
  onImagenesChange,
  maxImagenes = 5
}) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')

  const handleAgregar = () => {
    const valor = url.trim()
    setError('')

    if (!valor) {
      setError('Escribí la URL de la imagen.')
      return
    }
    if (!valor.startsWith('/') && !/^https?:\/\//.test(valor)) {
      setError('La URL tiene que empezar con / o con http:// o https://')
      return
    }
    if (valor.length > MAX_URL) {
      setError(`La URL no puede superar los ${MAX_URL} caracteres.`)
      return
    }
    if (imagenes.length >= maxImagenes) {
      setError(`Podés agregar hasta ${maxImagenes} imágenes.`)
      return
    }

    onImagenesChange([...imagenes, { id: crypto.randomUUID(), url: valor }])
    setUrl('')
  }

  // Enter en el campo agrega la imagen en vez de enviar todo el formulario.
  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleAgregar()
    }
  }

  return (
    <div className="image-uploader">
      <label htmlFor="producto-imagen-url">
        Imágenes del producto
      </label>

      <p className="image-uploader-ayuda">
        Podés agregar hasta {maxImagenes} imágenes por URL, por ejemplo
        /img/audio.svg o https://...
      </p>

      <div className="image-uploader-fila">
        <input
          id="producto-imagen-url"
          type="text"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="/img/celulares.svg"
          disabled={imagenes.length >= maxImagenes}
        />
        <button
          type="button"
          className="btn btn-secundario"
          onClick={handleAgregar}
          disabled={imagenes.length >= maxImagenes}
        >
          Agregar
        </button>
      </div>

      {error && (
        <p className="campo-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
