# front-ecommerce

Front en React (Vite) del e-commerce del Grupo 6. Consume la API REST del back
en Spring Boot: catalogo, busqueda, detalle, carrito y checkout, login y
registro, y para el vendedor la gestion de productos (con fotos) y categorias.

TPO 3 - Aplicaciones Interactivas - UADE 2C 2026
Back del proyecto: https://github.com/MG180698/G6-Tp0-Ecommerce

## Como levantarlo

Hace falta Node 18 o superior.

```bash
npm install
npm run dev
```

Abre en http://localhost:5173 (el back tiene que estar levantado en
http://localhost:8080). Para usar otra URL del back, copiar `.env.example` como
`.env` y cambiar `VITE_API_URL`.

## Estado global y sesion

- **Redux Toolkit** (`src/store/store.js`): un store con dos slices.
  - `features/auth/sesionSlice.js`: usuario logueado. Thunks `iniciarSesion`,
    `cerrarSesion` y `restaurarSesion` (pregunta `GET /api/usuarios/me` al
    cargar la pagina).
  - `features/carrito/carritoSlice.js`: el carrito del back. Lo leen la Navbar
    (contador), el detalle y la pantalla del carrito.
- **Token en cookie HttpOnly**: lo pone el back en el login y lo manda el
  navegador. El front no lo guarda en ningun lado (`services/api.js` usa
  `credentials: 'include'`). Si el back responde 401, se cierra la sesion en el
  store desde un solo lugar.
- **useContext**: los filtros de la busqueda (`features/busqueda/filtrosContext.js`).

## Estructura

```
public/
  img/            Imagenes de los productos de ejemplo
src/
  services/api.js pedirApi: unico acceso al back (URL, credenciales, errores, 401)
  store/          Store de Redux Toolkit
  hooks/          useApi (GET con loading/error), useModal, formatearPrecio
  components/     Compartido: Layout, Navbar, CartIcon, RutaVendedor, NoEncontrado
  test/           Configuracion y ayudas de los tests (Vitest)
  styles/         base.css: variables, reset y responsive
  features/       Un modulo por persona. Cada uno edita SOLO su carpeta.
    home/         Tomas
    busqueda/     Juli
    detalle/      Manuel
    carrito/      Lucia
    productos/    Luz
    categorias/   Maria Sol
    auth/         Dario
```

Cada modulo tiene su archivo `*Api.js` con las llamadas al back de esa pantalla
(todas pasan por `pedirApi`). Los datos tienen la forma de los DTOs del back:
importes `BigDecimal` como numero, fechas `LocalDateTime` sin zona y `rol`
`"CLIENTE"` o `"VENDEDOR"`.

Usuarios de prueba (los carga el back al arrancar), contraseña `Demo1234`:
`cliente@demo.com` y `vendedor@demo.com`.

## Tests

```bash
npm test             # una vez
npm run test:watch   # se vuelven a correr al guardar
```

Vitest + Testing Library sobre jsdom. No hace falta el back: `fetch` y los
`*Api.js` se reemplazan con `vi.mock` / `vi.stubGlobal`.

| Archivo | Que prueba |
|---|---|
| `services/api.test.js` | `pedirApi`: `credentials: 'include'`, 204, mensaje y status del error, back apagado, 401 que cierra la sesion |
| `features/carrito/carritoApi.test.js` | El carrito se crea si no existe (404) y se reintenta si ya existia (409) |
| `features/auth/sesionSlice.test.js` | Thunks y reducers de la sesion: restaurar, login ok y con error, logout sin conexion |
| `features/carrito/carritoSlice.test.js` | `condition` sin sesion, `procesando`, status del rechazo y reset al cambiar de usuario |
| `features/auth/validaciones.test.js`, `features/busqueda/filtrarProductos.test.js`, `features/carrito/sugeridos.test.js` | Funciones puras de validacion, filtrado y sugeridos del carrito |
| `components/RutaVendedor.test.jsx`, `features/auth/Login.test.jsx`, `features/productos/ProductForm.test.jsx` | Componentes renderizados: redireccion por rol, flujo del login y fotos al editar un producto |

Las ayudas comunes estan en `src/test/` (store de prueba, respuestas falsas).

## Como trabajamos

1. Rama propia por modulo: `feature/<modulo>`.
2. Cada uno toca solo `src/features/<su-modulo>/`. Lo compartido se avisa antes.
3. Commits chicos y seguidos, no uno solo al final.
4. PR a `main` cuando la pantalla anda. Mergear seguido.
5. Probar en escritorio y en movil: se evalua que sea responsive.

## Nota para quien escriba su pantalla

El proyecto usa `<StrictMode>`, asi que **en desarrollo React monta cada
componente dos veces** y el fetch sale duplicado. Por eso `useApi` tiene
la bandera `cancelado` y devuelve una funcion de limpieza. Si escribis tu
propio fetch, copiá ese patron o vas a ver parpadeos que parecen un bug.
