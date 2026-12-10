import { useEffect, useState } from 'react'
import { pedirApi } from '../services/api.js'

/**
 * GET a la API al montar el componente y cada vez que cambia la ruta.
 *
 *   const { data, loading, error, recargar } = useApi('/api/productos')
 *
 * Con ruta null no pide nada. recargar() vuelve a pedir la misma ruta.
 */
export function useApi(ruta) {
  const [data, setData] = useState(null)
  const [rutaCargada, setRutaCargada] = useState(null)
  const [error, setError] = useState(null)
  // Cambiarlo vuelve a disparar el efecto con la misma ruta.
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!ruta) return

    // Si la ruta cambia antes de que llegue la respuesta, se descarta.
    let cancelado = false

    async function cargar() {
      try {
        const json = await pedirApi(ruta)
        if (cancelado) return
        setData(json)
        setError(null)
      } catch (err) {
        if (!cancelado) setError(err.message)
      } finally {
        if (!cancelado) setRutaCargada(ruta)
      }
    }

    cargar()
    return () => { cancelado = true }
  }, [ruta, version])

  // Esta cargando mientras la ultima respuesta no sea de la ruta pedida.
  const loading = rutaCargada !== ruta
  const recargar = () => setVersion((anterior) => anterior + 1)
  return { data, loading, error: loading ? null : error, recargar }
}

/** 1234.5 -> "$ 1.234,50" */
export function formatearPrecio(valor) {
  if (valor == null) return '-'
  return valor.toLocaleString('es-AR', {
    style: 'currency', currency: 'ARS', minimumFractionDigits: 2,
  })
}
