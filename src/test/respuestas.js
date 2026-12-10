// Respuestas falsas de fetch para no depender del back en los tests.

export function respuestaJson(status, cuerpo) {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export function respuestaVacia(status = 204) {
  return new Response(null, { status })
}

// Un Error como el que lanza pedirApi.
export function errorApi(status, mensaje = `Error ${status}`) {
  const error = new Error(mensaje)
  error.status = status
  return error
}
