import { useState } from 'react'

// Si la URL no existe o no carga, muestra `reemplazo` en vez del icono de imagen rota.
export default function ImagenProducto({ src, alt = '', reemplazo = null, ...resto }) {
  const [fallida, setFallida] = useState(null)

  if (!src || src === fallida) return reemplazo
  return <img src={src} alt={alt} onError={() => setFallida(src)} {...resto} />
}
