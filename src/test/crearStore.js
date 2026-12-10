import { configureStore } from '@reduxjs/toolkit'
import sesionReducer from '../features/auth/sesionSlice.js'
import carritoReducer from '../features/carrito/carritoSlice.js'

// Store nuevo por test, con el mismo armado que store.js y un estado inicial opcional.
export function crearStore(estadoInicial) {
  return configureStore({
    reducer: { sesion: sesionReducer, carrito: carritoReducer },
    preloadedState: estadoInicial,
  })
}

export const cliente = { id: 2, username: 'cliente', email: 'cliente@demo.com', rol: 'CLIENTE' }
export const vendedor = { id: 1, username: 'vendedor', email: 'vendedor@demo.com', rol: 'VENDEDOR' }

export function sesionCon(usuario) {
  return { usuario, estado: 'listo', cargando: false, error: null }
}
