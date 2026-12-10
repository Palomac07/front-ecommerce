import { configureStore } from '@reduxjs/toolkit'
import sesionReducer from '../features/auth/sesionSlice.js'
import carritoReducer from '../features/carrito/carritoSlice.js'

// Un store para toda la app, con un slice por dominio. configureStore ya
// incluye el middleware de thunks y las Redux DevTools.
export const store = configureStore({
  reducer: {
    sesion: sesionReducer,
    carrito: carritoReducer,
  },
})
