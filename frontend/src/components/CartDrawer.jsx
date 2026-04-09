import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { formatPriceInINR } from "../lib/formatters";
import { getProductImage } from "../lib/productMedia";
import {
  removeCartItem,
  setCartItemQuantity,
  selectCart,
} from "../features/cart/cartSlice";

export default function CartDrawer({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { items } = useSelector(selectCart);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <button className="drawer-backdrop" type="button" aria-label="Close cart" onClick={onClose} />
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div>
            <span className="section-label">Cart</span>
            <h2>Your items</h2>
          </div>
          <button className="mini-button" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="drawer-items">
          {items.length === 0 ? (
            <div className="drawer-empty">
              <div>
                <h3>Your cart is empty</h3>
                <p>Add products from the catalog and they will appear here.</p>
              </div>
            </div>
          ) : (
            items.map((item) => (
              <div className="cart-line" key={item.id}>
                <img
                  className="cart-thumb"
                  src={getProductImage(item)}
                  alt={item.name}
                />
                <div>
                  <Link to={`/products/${item.id}`} onClick={onClose}>
                    <h4>{item.name}</h4>
                  </Link>
                  <small>{item.delivery_info}</small>
                  <div className="detail-price">
                    <strong>{formatPriceInINR(item.price)}</strong>
                  </div>
                  <div className="quantity-row">
                    <button
                      className="quantity-button"
                      type="button"
                      onClick={() =>
                        dispatch(
                          setCartItemQuantity({
                            productId: item.id,
                            quantity: item.quantity - 1,
                          }),
                        )
                      }
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      className="quantity-button"
                      type="button"
                      onClick={() =>
                        dispatch(
                          setCartItemQuantity({
                            productId: item.id,
                            quantity: item.quantity + 1,
                          }),
                        )
                      }
                    >
                      +
                    </button>
                    <button
                      className="mini-button"
                      type="button"
                      onClick={() => dispatch(removeCartItem(item.id))}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="drawer-footer">
          <div className="drawer-total">
            <span>Subtotal</span>
            <strong>{formatPriceInINR(subtotal)}</strong>
          </div>
          <Link className="buy-button" to="/checkout" onClick={onClose}>
            Proceed to checkout
          </Link>
        </div>
      </aside>
    </>
  );
}
