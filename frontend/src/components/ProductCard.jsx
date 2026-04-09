import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { addCartItem, selectCartQuantityById } from "../features/cart/cartSlice";
import { selectIsWishlisted, toggleWishlist } from "../features/engagement/engagementSlice";
import { formatPriceInINR } from "../lib/formatters";
import { getProductImage } from "../lib/productMedia";

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const quantity = useSelector((state) => selectCartQuantityById(state, product.id));
  const isWishlisted = useSelector((state) => selectIsWishlisted(state, product.id));

  return (
    <article className="product-card">
      <Link className="product-card-media" to={`/products/${product.id}`}>
        <img className="product-image" src={getProductImage(product)} alt={product.name} />
        <span className="image-chip">{product.category}</span>
      </Link>

      <div className="product-copy">
        <p className="product-brand">{product.brand}</p>
        <Link to={`/products/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>
        <p className="product-description">{product.description}</p>

        <div className="product-rating-row">
          <strong>{product.rating}</strong>
          <span>{product.review_count.toLocaleString()} ratings</span>
        </div>

        <div className="price-row">
          <strong>{formatPriceInINR(product.price)}</strong>
          <span>{formatPriceInINR(product.original_price)}</span>
        </div>

        <div className="badge-row">
          <span className="badge-pill">{product.badge}</span>
          <small>{product.delivery_info}</small>
        </div>

        <div className="card-actions">
          <button
            className="mini-button"
            type="button"
            onClick={() => dispatch(toggleWishlist(product))}
          >
            {isWishlisted ? "Wishlisted" : "Wishlist"}
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={() => dispatch(addCartItem(product))}
          >
            {quantity > 0 ? `Added (${quantity})` : "Add to cart"}
          </button>
          <Link className="detail-button" to={`/products/${product.id}`}>
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
