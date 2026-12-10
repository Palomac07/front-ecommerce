const MAX_SUGERIDOS = 4

// Hasta 4 productos con stock que no esten en el carrito, primero los de las
// mismas categorias que lo que ya se eligio.
export function elegirSugeridos(productos, carrito) {
  const enCarrito = new Set(carrito.items.map((item) => item.productoId))
  const categorias = new Set(
    productos.filter((producto) => enCarrito.has(producto.id)).map((producto) => producto.categoriaNombre),
  )
  return productos
    .filter((producto) => !enCarrito.has(producto.id) && producto.stock > 0)
    .sort((a, b) => categorias.has(b.categoriaNombre) - categorias.has(a.categoriaNombre))
    .slice(0, MAX_SUGERIDOS)
}
