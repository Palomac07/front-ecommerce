import { describe, expect, it } from 'vitest'
import { elegirSugeridos } from './sugeridos.js'

const producto = (id, categoriaNombre, stock = 5) => ({ id, nombre: `P${id}`, categoriaNombre, stock })

const catalogo = [
  producto(1, 'Audio'), producto(2, 'Celulares'), producto(3, 'Celulares', 0),
  producto(4, 'Notebooks'), producto(5, 'Celulares'), producto(6, 'Audio'), producto(7, 'Celulares'),
]

describe('elegirSugeridos', () => {
  it('muestra como maximo 4, sin los que ya estan en el carrito ni los sin stock', () => {
    const sugeridos = elegirSugeridos(catalogo, { items: [{ productoId: 1 }] })

    expect(sugeridos).toHaveLength(4)
    expect(sugeridos.map((p) => p.id)).not.toContain(1)
    expect(sugeridos.map((p) => p.id)).not.toContain(3)
  })

  it('prioriza las categorias de lo que ya se eligio', () => {
    const sugeridos = elegirSugeridos(catalogo, { items: [{ productoId: 2 }] })

    expect(sugeridos.map((p) => p.id)).toEqual([5, 7, 1, 4])
  })

  it('con el carrito vacio sugiere los primeros del catalogo', () => {
    expect(elegirSugeridos(catalogo, { items: [] }).map((p) => p.id)).toEqual([1, 2, 4, 5])
  })
})
