import { pedirApi } from '../../services/api.js'

/**
 * Acceso al back para autenticacion y usuarios.
 *
 * Conectado a la API real de Spring Boot (http://localhost:8080) a traves de
 * pedirApi. Las pantallas no cambian, porque solo conocen estas funciones y
 * no saben de URLs.
 *
 * Todas devuelven una promesa: se cumple con el DTO del back o se rechaza con
 * un Error cuyo mensaje es el que manda el back (campo "error" de ErrorResponse).
 */

/**
 * POST /api/auth/login con { email, password } -> LoginResponse
 *
 * Si las credenciales no coinciden, el back responde 401 con el mismo mensaje
 * tanto si el email no existe como si la contrasenia esta mal, para no revelar
 * que emails estan registrados.
 */
export async function login({ email, password }) {
  return pedirApi('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

/**
 * POST /api/usuarios con UsuarioRequest -> 201 UsuarioResponse
 *
 * No se manda rol: el back siempre crea el usuario como CLIENTE. Si el email o
 * el username ya existen, responde 400 con el mensaje de DatoDuplicadoException.
 */
export async function registrar(datos) {
  return pedirApi('/api/usuarios', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

/**
 * GET /api/usuarios/{id} -> UsuarioResponse (sin la password)
 *
 * Requiere el header Authorization: Bearer <token>, que pedirApi agrega solo.
 */
export async function buscarUsuario(id) {
  return pedirApi(`/api/usuarios/${id}`)
}
