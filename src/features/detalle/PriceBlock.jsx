import { formatearPrecio } from '../../hooks/useApi.js'

export default function PriceBlock({ precio }) {
  return (
    <div className="price-block">
      <div className="price-block__principal">
        <span className="price-block__valor">{formatearPrecio(precio)}</span>
      </div>
    </div>
  )
}
