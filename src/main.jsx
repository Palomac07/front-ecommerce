import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { store } from './store/store.js'
import { configurarSesionExpirada } from './services/api.js'
import { restaurarSesion, sesionVencida } from './features/auth/sesionSlice.js'
import './styles/base.css'

// Cualquier 401 cierra la sesion en el store, desde un solo lugar.
configurarSesionExpirada(() => store.dispatch(sesionVencida()))

// El store se pierde con el F5, la cookie no: se le pregunta al back quien esta logueado.
store.dispatch(restaurarSesion())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
