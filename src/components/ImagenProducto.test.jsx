import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ImagenProducto from './ImagenProducto.jsx'

describe('ImagenProducto', () => {
  it('muestra la imagen mientras carga bien', () => {
    render(<ImagenProducto src="/img/a.webp" alt="Celular" reemplazo={<span>Sin imagen</span>} />)
    expect(screen.getByRole('img', { name: 'Celular' })).toHaveAttribute('src', '/img/a.webp')
  })

  it('si la URL falla muestra el reemplazo', () => {
    render(<ImagenProducto src="/img/no-existe.webp" alt="Celular" reemplazo={<span>Sin imagen</span>} />)

    fireEvent.error(screen.getByRole('img', { name: 'Celular' }))

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('Sin imagen')).toBeInTheDocument()
  })

  it('sin URL muestra el reemplazo directamente', () => {
    render(<ImagenProducto src={null} reemplazo={<span>Sin imagen</span>} />)
    expect(screen.getByText('Sin imagen')).toBeInTheDocument()
  })
})
