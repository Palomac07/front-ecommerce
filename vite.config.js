import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // El back solo acepta pedidos (CORS) desde el puerto 5173. Si estuviera
    // ocupado, Vite usaria otro y todo fallaria: mejor que avise.
    port: 5173,
    strictPort: true,
  },
  test: {
    // jsdom simula el navegador (document, window) para renderizar componentes.
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
  },
})
