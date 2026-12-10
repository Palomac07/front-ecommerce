import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { login, logout, obtenerMiCuenta } from './authApi.js'

// Sesion: solo los datos publicos del usuario. El token no esta en el front,
// vive en una cookie HttpOnly que maneja el navegador.

const initialState = {
  usuario: null,
  // 'verificando' hasta que el back responde si hay sesion; despues 'listo'.
  estado: 'verificando',
  cargando: false,
  error: null,
}

// Al cargar la pagina. Un 401 no es un error: no hay nadie logueado.
export const restaurarSesion = createAsyncThunk(
  'sesion/restaurar',
  async (_, { rejectWithValue }) => {
    try {
      return await obtenerMiCuenta()
    } catch (error) {
      if (error.status === 401) return null
      return rejectWithValue(error.message)
    }
  },
)

// Despacha pending, fulfilled (con el usuario) o rejected. rejectWithValue
// hace que el rejected lleve el mensaje del back.
export const iniciarSesion = createAsyncThunk(
  'sesion/iniciar',
  async (credenciales, { rejectWithValue }) => {
    try {
      const respuesta = await login(credenciales)
      return respuesta.usuario
    } catch (error) {
      return rejectWithValue(error.message)
    }
  },
)

// Si el back no responde, igual se cierra la sesion en el front.
export const cerrarSesion = createAsyncThunk('sesion/cerrar', async () => {
  try {
    await logout()
  } catch {
    // Sin conexion: la cookie vence sola con el JWT.
  }
})

const sesionSlice = createSlice({
  name: 'sesion',
  initialState,
  reducers: {
    // La despacha api.js ante un 401. Immer permite "mutar" el estado.
    sesionVencida: (state) => {
      state.usuario = null
    },
    limpiarError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restaurarSesion.fulfilled, (state, action) => {
        state.usuario = action.payload
        state.estado = 'listo'
      })
      .addCase(restaurarSesion.rejected, (state) => {
        state.usuario = null
        state.estado = 'listo'
      })
      .addCase(iniciarSesion.pending, (state) => {
        state.cargando = true
        state.error = null
      })
      .addCase(iniciarSesion.fulfilled, (state, action) => {
        state.usuario = action.payload
        state.estado = 'listo'
        state.cargando = false
      })
      .addCase(iniciarSesion.rejected, (state, action) => {
        state.cargando = false
        state.error = action.payload ?? action.error.message
      })
      .addCase(cerrarSesion.fulfilled, (state) => {
        state.usuario = null
      })
  },
})

export const { sesionVencida, limpiarError } = sesionSlice.actions

export const selectUsuario = (state) => state.sesion.usuario
export const selectEstaLogueado = (state) => state.sesion.usuario !== null
export const selectEsVendedor = (state) => state.sesion.usuario?.rol === 'VENDEDOR'
export const selectSesionVerificada = (state) => state.sesion.estado === 'listo'
export const selectCargandoLogin = (state) => state.sesion.cargando
export const selectErrorLogin = (state) => state.sesion.error

export default sesionSlice.reducer
