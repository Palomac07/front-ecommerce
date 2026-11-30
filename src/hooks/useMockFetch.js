import { useEffect, useState } from 'react'

/**
 * Lee un JSON de /public/data/ simulando una llamada al back.
 *
 * Cuando conectemos la API real de Spring Boot, lo unico que cambia es la
 * URL del fetch: la forma de los datos ya es la misma que devuelven los DTOs,
 * asi que los componentes no se tocan.
 *
 *   const { data, loading, error } = useMockFetch('productos')
 */
export function useMockFetch(nombreArchivo) {
  const [data, setData] = useState(null)
  // De que archivo es la ultima respuesta (ok o error) que llego.
  const [archivoCargado, setArchivoCargado] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!nombreArchivo) return

    let cancelado = false

    // Los setState van solo en los callbacks, cuando llega la respuesta:
    // nunca directamente en el cuerpo del efecto.
    fetch(`/data/${nombreArchivo}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`No se encontro /data/${nombreArchivo}.json`)
        return res.json()
      })
      .then((json) => {
        if (cancelado) return
        setData(json)
        setError(null)
      })
      .catch((err) => { if (!cancelado) setError(err.message) })
      .finally(() => { if (!cancelado) setArchivoCargado(nombreArchivo) })

    return () => { cancelado = true }
  }, [nombreArchivo])

  // loading y error se calculan en el render en vez de resetearlos en el
  // efecto: esta cargando mientras la ultima respuesta no sea de este archivo.
  const loading = archivoCargado !== nombreArchivo
  return { data, loading, error: loading ? null : error }
}

/** Formatea un importe (BigDecimal en el back) como precio en pesos. */
export function formatearPrecio(valor) {
  if (valor == null) return '-'
  return valor.toLocaleString('es-AR', {
    style: 'currency', currency: 'ARS', minimumFractionDigits: 2,
  })
}
