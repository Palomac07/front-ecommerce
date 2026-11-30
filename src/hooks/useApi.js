import { useEffect, useState } from 'react'
import { pedirApi } from '../services/api.js'

/**
 * Hace un GET a la API real de Spring Boot cuando el componente se monta y
 * cada vez que cambia la ruta.
 *
 *   const { data, loading, error } = useApi('/api/productos')
 *
 * Con ruta null no pide nada (sirve para esperar a tener un dato, como un id).
 * data tiene la forma del DTO del back y error el mensaje de ErrorResponse.
 *
 * recargar() vuelve a pedir la misma ruta (por ejemplo, despues de crear o
 * borrar algo). Mientras llega, se sigue mostrando la lista anterior.
 */
export function useApi(ruta) {
  const [data, setData] = useState(null)
  // De que ruta es la ultima respuesta (ok o error) que llego.
  const [rutaCargada, setRutaCargada] = useState(null)
  const [error, setError] = useState(null)
  // Contador: cambiarlo vuelve a disparar el efecto con la misma ruta.
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!ruta) return

    // Si la ruta cambia o el componente se desmonta antes de que llegue la
    // respuesta, se descarta: asi no se muestra el dato de una ruta vieja.
    let cancelado = false

    // Los setState van despues del await, cuando llega la respuesta: nunca
    // directamente en el cuerpo del efecto.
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

  // loading se calcula en el render: esta cargando mientras la ultima
  // respuesta no sea de la ruta pedida.
  const loading = rutaCargada !== ruta
  const recargar = () => setVersion((anterior) => anterior + 1)
  return { data, loading, error: loading ? null : error, recargar }
}

/** Formatea un importe (BigDecimal en el back) como precio en pesos. */
export function formatearPrecio(valor) {
  if (valor == null) return '-'
  return valor.toLocaleString('es-AR', {
    style: 'currency', currency: 'ARS', minimumFractionDigits: 2,
  })
}
