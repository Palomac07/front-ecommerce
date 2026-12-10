import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import CampoFormulario from './CampoFormulario.jsx'
import {
  cerrarSesion,
  iniciarSesion,
  limpiarError,
  selectCargandoLogin,
  selectErrorLogin,
  selectUsuario,
} from './sesionSlice.js'
import { hayErrores, validarLogin } from './validaciones.js'
import './auth.css'

// El formulario solo despacha iniciarSesion y lee del store si esta cargando
// y el error. Con sesion abierta muestra los datos de la cuenta.
export default function Login() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const usuario = useSelector(selectUsuario)

  async function handleCerrarSesion() {
    await dispatch(cerrarSesion())
    navigate('/login', { replace: true })
  }

  if (usuario) {
    return <SesionActiva usuario={usuario} onCerrarSesion={handleCerrarSesion} />
  }
  return <FormularioLogin />
}

/** "2026-09-01T12:00:00" (LocalDateTime, sin zona) -> "1 de septiembre de 2026" */
function formatearFecha(fecha) {
  if (!fecha) return '-'
  return new Date(fecha).toLocaleDateString('es-AR', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

function SesionActiva({ usuario, onCerrarSesion }) {
  return (
    <section className="auth">
      <div className="auth-tarjeta card">
        <h1>Ya ingresaste</h1>
        <p className="auth-subtitulo">Estos son los datos de tu cuenta.</p>

        <dl className="auth-datos">
          <dt>Nombre</dt>
          <dd>{usuario.nombre} {usuario.apellido}</dd>

          <dt>Usuario</dt>
          <dd>{usuario.username}</dd>

          <dt>Email</dt>
          <dd>{usuario.email}</dd>

          <dt>Rol</dt>
          <dd>{usuario.rol === 'VENDEDOR' ? 'Vendedor' : 'Cliente'}</dd>

          <dt>Miembro desde</dt>
          <dd>{formatearFecha(usuario.fechaRegistro)}</dd>
        </dl>

        <div className="auth-acciones">
          <Link to="/" className="btn">Ir al inicio</Link>
          <button type="button" className="btn btn-secundario" onClick={onCerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </section>
  )
}

function FormularioLogin() {
  const navigate = useNavigate()
  const location = useLocation()

  // Si llega desde el registro, viene con el email recien creado.
  const emailRegistrado = location.state?.emailRegistrado

  // Los campos son estado local: al store va solo lo que usan otros componentes.
  const [valores, setValores] = useState({ email: emailRegistrado ?? '', password: '' })
  const [errores, setErrores] = useState({})

  const dispatch = useDispatch()
  const enviando = useSelector(selectCargandoLogin)
  const errorServidor = useSelector(selectErrorLogin)

  // Al salir de la pantalla se borra el error.
  useEffect(() => () => { dispatch(limpiarError()) }, [dispatch])

  function handleChange(event) {
    const { name, value } = event.target
    setValores((anteriores) => ({ ...anteriores, [name]: value }))
    setErrores((anteriores) => ({ ...anteriores, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nuevosErrores = validarLogin(valores)
    setErrores(nuevosErrores)
    dispatch(limpiarError())
    if (hayErrores(nuevosErrores)) return

    try {
      // unwrap() lanza si fue rejected.
      await dispatch(iniciarSesion({
        email: valores.email.trim(),
        password: valores.password,
      })).unwrap()

      // Vuelve a la pantalla desde donde lo mandaron al login.
      navigate(location.state?.desde ?? '/', { replace: true })
    } catch {
      // El mensaje de error ya esta en el store.
    }
  }

  return (
    <section className="auth">
      <div className="auth-tarjeta card">
        <h1>Ingresar</h1>
        <p className="auth-subtitulo">
          Usá el email y la contraseña con los que te registraste.
        </p>

        {emailRegistrado && !errorServidor && (
          <p className="auth-aviso" role="status">
            Cuenta creada. Ingresá con tu email y contraseña.
          </p>
        )}

        {errorServidor && (
          <p className="auth-alerta" role="alert">{errorServidor}</p>
        )}

        {/* noValidate: los errores los muestra validarLogin, con los mensajes del back */}
        <form onSubmit={handleSubmit} noValidate>
          <CampoFormulario
            id="login-email"
            etiqueta="Email"
            type="email"
            name="email"
            autoComplete="email"
            value={valores.email}
            onChange={handleChange}
            error={errores.email}
          />

          <CampoFormulario
            id="login-password"
            etiqueta="Contraseña"
            type="password"
            name="password"
            autoComplete="current-password"
            value={valores.password}
            onChange={handleChange}
            error={errores.password}
          />

          <button type="submit" className="btn auth-boton" disabled={enviando}>
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <p className="auth-pie">
          ¿No tenés cuenta? <Link to="/registro">Creá una</Link>
        </p>

        <p className="auth-nota">
          Demo: <strong>cliente@demo.com</strong> (cliente) o <strong>vendedor@demo.com</strong> (vendedor),
          contraseña <strong>Demo1234</strong>.
        </p>
      </div>
    </section>
  )
}
