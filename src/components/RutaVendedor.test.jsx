import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { cliente, crearStore, sesionCon, vendedor } from '../test/crearStore.js'
import RutaVendedor from './RutaVendedor.jsx'

function renderizarCon(sesion) {
  render(
    <Provider store={crearStore({ sesion })}>
      <MemoryRouter initialEntries={['/mis-productos']}>
        <Routes>
          <Route path="/" element={<p>Inicio</p>} />
          <Route path="/mis-productos" element={<RutaVendedor><p>Panel del vendedor</p></RutaVendedor>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('RutaVendedor', () => {
  it('mientras verifica la sesion no decide nada', () => {
    renderizarCon({ usuario: null, estado: 'verificando', cargando: false, error: null })
    expect(screen.getByRole('status')).toHaveTextContent('Verificando sesión')
  })

  it('un vendedor ve el contenido', () => {
    renderizarCon(sesionCon(vendedor))
    expect(screen.getByText('Panel del vendedor')).toBeInTheDocument()
  })

  it('un cliente vuelve al inicio', () => {
    renderizarCon(sesionCon(cliente))
    expect(screen.getByText('Inicio')).toBeInTheDocument()
    expect(screen.queryByText('Panel del vendedor')).not.toBeInTheDocument()
  })

  it('sin sesion vuelve al inicio', () => {
    renderizarCon(sesionCon(null))
    expect(screen.getByText('Inicio')).toBeInTheDocument()
  })
})
