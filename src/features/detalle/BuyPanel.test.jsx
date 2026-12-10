import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { cliente, crearStore, sesionCon } from '../../test/crearStore.js'
import BuyPanel from './BuyPanel.jsx'

vi.mock('../carrito/carritoApi.js', () => ({
  obtenerCarrito: vi.fn(), agregarItem: vi.fn(), cambiarCantidad: vi.fn(),
  quitarItem: vi.fn(), vaciar: vi.fn(), checkout: vi.fn(),
}))
vi.mock('../auth/authApi.js', () => ({ login: vi.fn(), logout: vi.fn(), obtenerMiCuenta: vi.fn() }))

const producto = { id: 7, nombre: 'MacBook', precio: 1000, stock: 3 }

function renderizarCon(enCarrito) {
  const items = enCarrito ? [{ productoId: 7, cantidad: enCarrito }] : []
  render(
    <Provider store={crearStore({
      sesion: sesionCon(cliente),
      carrito: { carrito: { items, cantidadProductos: enCarrito }, estado: 'listo', error: null, procesando: false },
    })}>
      <MemoryRouter><BuyPanel producto={producto} /></MemoryRouter>
    </Provider>,
  )
}

describe('BuyPanel', () => {
  it('sin nada en el carrito deja elegir hasta el stock', async () => {
    renderizarCon(0)
    const mas = screen.getByRole('button', { name: 'Aumentar cantidad' })

    await userEvent.click(mas)
    await userEvent.click(mas)

    expect(screen.getByLabelText('Cantidad:')).toHaveValue(3)
    expect(mas).toBeDisabled()
  })

  it('descuenta lo que ya esta en el carrito', async () => {
    renderizarCon(2)

    expect(screen.getByText(/1 disponible, 2 en tu carrito/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Aumentar cantidad' })).toBeDisabled()
  })

  it('si ya estan todas en el carrito no deja agregar y ofrece ir al carrito', () => {
    renderizarCon(3)

    expect(screen.getByText('Ya tenés las 3 unidades disponibles en el carrito.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Ir al carrito' })).toBeEnabled()
  })
})
