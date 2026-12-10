import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ProductForm from './ProductForm.jsx'

const categorias = [{ id: 1, nombre: 'Celulares' }, { id: 3, nombre: 'Audio' }]

const productoGuardado = {
  id: 10,
  nombre: 'Parlante',
  descripcion: 'Bluetooth',
  precio: 1500,
  stock: 4,
  categoriaNombre: 'Audio',
  imagenes: [
    { id: 101, url: '/img/a.webp', orden: 1 },
    { id: 102, url: '/img/b.webp', orden: 2 },
  ],
}

describe('ProductForm', () => {
  it('al editar carga los datos y la categoria por nombre', () => {
    render(<ProductForm productoInicial={productoGuardado} categorias={categorias} onGuardar={vi.fn()} onCancelar={vi.fn()} />)

    expect(screen.getByLabelText(/Nombre/)).toHaveValue('Parlante')
    expect(screen.getByLabelText(/Categoría/)).toHaveValue('3')
    expect(screen.getAllByRole('img')).toHaveLength(2)
  })

  it('una foto guardada se puede quitar y viaja en imagenesAQuitar', async () => {
    const onGuardar = vi.fn()
    render(<ProductForm productoInicial={productoGuardado} categorias={categorias} onGuardar={onGuardar} onCancelar={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Quitar imagen 1' }))
    expect(screen.getAllByRole('img')).toHaveLength(1)

    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({
      nombre: 'Parlante',
      precio: 1500,
      categoriaId: 3,
      imagenes: [],
      imagenesAQuitar: [101],
    }))
  })

  it('valida con los limites del back y no llama a onGuardar', async () => {
    const onGuardar = vi.fn()
    render(<ProductForm categorias={categorias} onGuardar={onGuardar} onCancelar={vi.fn()} />)

    await userEvent.type(screen.getByLabelText(/Nombre/), 'x'.repeat(101))
    await userEvent.type(screen.getByLabelText(/Precio/), '10.555')
    await userEvent.click(screen.getByRole('button', { name: 'Publicar producto' }))

    expect(screen.getByText('El nombre no puede superar los 100 caracteres.')).toBeInTheDocument()
    expect(screen.getByText('La descripción es obligatoria.')).toBeInTheDocument()
    expect(screen.getByText('El precio admite hasta 10 cifras enteras y 2 decimales.')).toBeInTheDocument()
    expect(screen.getByText('Seleccioná una categoría.')).toBeInTheDocument()
    expect(onGuardar).not.toHaveBeenCalled()
  })

  it('cancelar no guarda nada', async () => {
    const onGuardar = vi.fn()
    const onCancelar = vi.fn()
    render(<ProductForm productoInicial={productoGuardado} categorias={categorias} onGuardar={onGuardar} onCancelar={onCancelar} />)

    await userEvent.click(screen.getByRole('button', { name: 'Quitar imagen 2' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(onCancelar).toHaveBeenCalled()
    expect(onGuardar).not.toHaveBeenCalled()
  })
})
