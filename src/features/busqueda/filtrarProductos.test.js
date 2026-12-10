import { describe, expect, it } from 'vitest'
import { filtrarProductos, validarPrecios } from './filtrarProductos.js'

const categorias = [
  { id: 1, nombre: 'Celulares' },
  { id: 3, nombre: 'Audio' },
]

const productos = [
  { id: 1, nombre: 'iPhone 13', precio: 900, categoriaNombre: 'Celulares' },
  { id: 2, nombre: 'Auriculares Beats', precio: 150, categoriaNombre: 'Audio' },
  { id: 3, nombre: 'Batería MagSafe', precio: 100, categoriaNombre: 'Celulares' },
]

const sinFiltros = { texto: '', categoriaId: '', minimo: '', maximo: '', orden: '' }
const nombres = (lista) => lista.map((p) => p.nombre)

describe('filtrarProductos', () => {
  it('sin filtros devuelve todo', () => {
    expect(filtrarProductos(productos, categorias, sinFiltros)).toHaveLength(3)
  })

  it('busca sin importar mayusculas ni tildes', () => {
    const resultado = filtrarProductos(productos, categorias, { ...sinFiltros, texto: '  BATERIA ' })
    expect(nombres(resultado)).toEqual(['Batería MagSafe'])
  })

  it('filtra por categoria usando el nombre que manda el back', () => {
    const resultado = filtrarProductos(productos, categorias, { ...sinFiltros, categoriaId: '1' })
    expect(nombres(resultado)).toEqual(['iPhone 13', 'Batería MagSafe'])
  })

  it('filtra por rango de precio y ordena', () => {
    const resultado = filtrarProductos(productos, categorias, {
      ...sinFiltros, minimo: '100', maximo: '500', orden: 'precio-desc',
    })
    expect(nombres(resultado)).toEqual(['Auriculares Beats', 'Batería MagSafe'])
  })

  it('ordena por nombre en castellano', () => {
    const resultado = filtrarProductos(productos, categorias, { ...sinFiltros, orden: 'nombre' })
    expect(nombres(resultado)).toEqual(['Auriculares Beats', 'Batería MagSafe', 'iPhone 13'])
  })

  it('con precios invalidos no devuelve nada', () => {
    expect(filtrarProductos(productos, categorias, { ...sinFiltros, minimo: '500', maximo: '100' })).toEqual([])
  })
})

describe('validarPrecios', () => {
  it('acepta vacios y rangos correctos', () => {
    expect(validarPrecios('', '')).toBe('')
    expect(validarPrecios('10', '20')).toBe('')
  })

  it('rechaza negativos y minimo mayor que maximo', () => {
    expect(validarPrecios('-1', '')).toMatch(/mayores o iguales a cero/)
    expect(validarPrecios('30', '20')).toMatch(/no puede superar al máximo/)
  })
})
