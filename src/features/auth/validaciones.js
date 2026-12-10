// Las mismas reglas que valida el back con Bean Validation. Aca solo sirven
// para avisar antes de mandar: el back vuelve a validar todo.
// Cada funcion devuelve { campo: mensaje } con los campos que fallaron.

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validarEmail(email) {
  const valor = email.trim()

  if (!valor) return 'El email es obligatorio'
  if (!FORMATO_EMAIL.test(valor)) return 'El email no tiene un formato válido'
  if (valor.length > 100) return 'El email no puede superar los 100 caracteres'
  return null
}

function validarTexto(valor, nombreCampo, maximo) {
  const limpio = valor.trim()

  if (!limpio) return `${nombreCampo} es obligatorio`
  if (limpio.length > maximo) {
    return `${nombreCampo} no puede superar los ${maximo} caracteres`
  }
  return null
}

function soloErrores(resultados) {
  return Object.fromEntries(
    Object.entries(resultados).filter(([, mensaje]) => mensaje),
  )
}

export function hayErrores(errores) {
  return Object.keys(errores).length > 0
}

export function validarLogin({ email, password }) {
  return soloErrores({
    email: validarEmail(email),
    password: password.trim() ? null : 'La contraseña es obligatoria',
  })
}

// La confirmacion de la contraseña no viaja al back: evita errores de tipeo.
export function validarRegistro(datos) {
  let password = null
  if (!datos.password.trim()) password = 'La contraseña es obligatoria'
  else if (datos.password.length < 6) {
    password = 'La contraseña debe tener al menos 6 caracteres'
  }

  let confirmarPassword = null
  if (!datos.confirmarPassword) confirmarPassword = 'Repetí la contraseña'
  else if (datos.confirmarPassword !== datos.password) {
    confirmarPassword = 'Las contraseñas no coinciden'
  }

  return soloErrores({
    username: validarTexto(datos.username, 'El nombre de usuario', 50),
    email: validarEmail(datos.email),
    password,
    confirmarPassword,
    nombre: validarTexto(datos.nombre, 'El nombre', 50),
    apellido: validarTexto(datos.apellido, 'El apellido', 50),
  })
}
