import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cliente, crearStore } from '../../test/crearStore.js'
import { errorApi } from '../../test/respuestas.js'
import { login } from './authApi.js'
import Login from './Login.jsx'

vi.mock('./authApi.js', () => ({ login: vi.fn(), logout: vi.fn(), obtenerMiCuenta: vi.fn() }))

function renderizarLogin(state) {
  const store = crearStore()
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<p>Inicio</p>} />
          <Route path="/carrito" element={<p>Tu carrito</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
  return store
}

describe('Login', () => {
  beforeEach(() => {
    vi.mocked(login).mockReset()
  })

  it('valida en el front antes de llamar al back', async () => {
    renderizarLogin()

    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(screen.getByText('El email es obligatorio')).toBeInTheDocument()
    expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('con credenciales correctas vuelve a la pantalla desde donde vino', async () => {
    login.mockResolvedValue({ token: 'x', usuario: cliente })
    const store = renderizarLogin({ desde: '/carrito' })

    await userEvent.type(screen.getByLabelText('Email'), ' cliente@demo.com ')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Demo1234')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByText('Tu carrito')).toBeInTheDocument()
    expect(login).toHaveBeenCalledWith({ email: 'cliente@demo.com', password: 'Demo1234' })
    expect(store.getState().sesion.usuario).toEqual(cliente)
  })

  it('muestra el error del back si las credenciales son incorrectas', async () => {
    login.mockRejectedValue(errorApi(401, 'Email o contraseña incorrectos'))
    renderizarLogin()

    await userEvent.type(screen.getByLabelText('Email'), 'cliente@demo.com')
    await userEvent.type(screen.getByLabelText('Contraseña'), 'mal')
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos')
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeEnabled()
  })
})
