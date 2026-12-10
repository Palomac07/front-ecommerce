import { createAsyncThunk, createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit'
import { cerrarSesion, iniciarSesion, sesionVencida } from '../auth/sesionSlice.js'
import {
  agregarItem,
  cambiarCantidad as cambiarCantidadApi,
  checkout,
  obtenerCarrito,
  quitarItem,
  vaciar,
} from './carritoApi.js'

// Carrito: el CarritoDTO tal como lo devuelve el back, que calcula los
// totales. Lo leen la Navbar (contador), el detalle y la pantalla del carrito.

const initialState = {
  carrito: null,
  estado: 'inactivo', // 'inactivo' | 'cargando' | 'listo' | 'error'
  error: null,
  procesando: false, // hay una operacion en curso: evita dobles clics
}

// El rejected lleva el mensaje y el status HTTP: sin rejectWithValue RTK solo
// guarda el mensaje y no se podria distinguir un 401 de un 409 (sin stock).
const llamarApi = (llamada) => async (argumento, { rejectWithValue }) => {
  try {
    return await llamada(argumento)
  } catch (error) {
    return rejectWithValue({ mensaje: error.message, status: error.status })
  }
}

export const cargarCarrito = createAsyncThunk(
  'carrito/cargar',
  llamarApi(() => obtenerCarrito()),
  {
    // No corre sin sesion (lee otro slice con getState) ni si ya esta cargando.
    condition: (_, { getState }) => {
      const { sesion, carrito } = getState()
      return sesion.usuario !== null && carrito.estado !== 'cargando'
    },
  },
)

export const agregarAlCarrito = createAsyncThunk(
  'carrito/agregar',
  llamarApi(({ productoId, cantidad }) => agregarItem(productoId, cantidad)),
)

export const cambiarCantidad = createAsyncThunk(
  'carrito/cambiarCantidad',
  llamarApi(({ productoId, cantidad }) => cambiarCantidadApi(productoId, cantidad)),
)

export const quitarDelCarrito = createAsyncThunk(
  'carrito/quitar',
  llamarApi((productoId) => quitarItem(productoId)),
)

export const vaciarCarrito = createAsyncThunk(
  'carrito/vaciar',
  llamarApi(async () => {
    await vaciar()
    return obtenerCarrito()
  }),
)

// Devuelve el comprobante y el carrito ya vacio.
export const finalizarCompra = createAsyncThunk(
  'carrito/checkout',
  llamarApi(async () => {
    const resultado = await checkout()
    const carrito = await obtenerCarrito()
    return { resultado, carrito }
  }),
)

const operaciones = [agregarAlCarrito, cambiarCantidad, quitarDelCarrito, vaciarCarrito, finalizarCompra]

const carritoSlice = createSlice({
  name: 'carrito',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarCarrito.pending, (state) => {
        state.estado = 'cargando'
        state.error = null
      })
      .addCase(cargarCarrito.fulfilled, (state, action) => {
        state.carrito = action.payload
        state.estado = 'listo'
      })
      .addCase(cargarCarrito.rejected, (state, action) => {
        state.estado = 'error'
        state.error = action.payload?.mensaje ?? action.error.message
      })
      .addCase(finalizarCompra.fulfilled, (state, action) => {
        state.carrito = action.payload.carrito
      })
      // Acciones de otro slice: si cambia el usuario, se descarta el carrito anterior.
      .addCase(iniciarSesion.fulfilled, () => initialState)
      .addCase(cerrarSesion.fulfilled, () => initialState)
      .addCase(sesionVencida, () => initialState)
      .addMatcher(isFulfilled(agregarAlCarrito, cambiarCantidad, quitarDelCarrito, vaciarCarrito), (state, action) => {
        state.carrito = action.payload
        state.estado = 'listo'
      })
      .addMatcher(isPending(...operaciones), (state) => {
        state.procesando = true
      })
      .addMatcher(isFulfilled(...operaciones), (state) => {
        state.procesando = false
      })
      .addMatcher(isRejected(...operaciones), (state) => {
        state.procesando = false
      })
  },
})

export const selectCarrito = (state) => state.carrito.carrito
export const selectCantidadCarrito = (state) => state.carrito.carrito?.cantidadProductos ?? 0
export const selectEstadoCarrito = (state) => state.carrito.estado
export const selectErrorCarrito = (state) => state.carrito.error
export const selectProcesandoCarrito = (state) => state.carrito.procesando

export default carritoSlice.reducer
