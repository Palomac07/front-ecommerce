import { pedirApi } from '../../services/api.js'

// El back deja el token en una cookie HttpOnly. La respuesta tambien lo trae
// (para Swagger), pero el front solo usa el usuario.
export function login({ email, password }) {
  return pedirApi('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

// El front no puede borrar una cookie HttpOnly: la borra el back.
export function logout() {
  return pedirApi('/api/auth/logout', { method: 'POST' })
}

// Quien esta logueado segun la cookie. Sin sesion responde 401.
export function obtenerMiCuenta() {
  return pedirApi('/api/usuarios/me')
}

// El back siempre crea un CLIENTE.
export function registrar(datos) {
  return pedirApi('/api/usuarios', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}
