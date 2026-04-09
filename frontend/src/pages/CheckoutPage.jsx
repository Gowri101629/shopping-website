import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import { fetchAccount, selectAuth } from "../features/auth/authSlice";
import { clearBuyNow, placeOrder, selectCheckoutItems } from "../features/cart/cartSlice";
import { formatPriceInINR } from "../lib/formatters";
import { getProductImage } from "../lib/productMedia";

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCheckoutItems);
  const { token, currentUser, profileStatus } = useSelector(selectAuth);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const requiresSignIn = !token;

  if (items.length === 0) {
    return (
      <main className="page-shell">
        <div className="empty-state">
          <h3>No items ready for checkout</h3>
          <p>Add something to cart or use Buy now from a product page.</p>
          <Link className="detail-button" to="/">
            Go back home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <section className="details-layout">
        <div className="details-summary">
          <div>
            <span className="section-label">Checkout</span>
            <h1>Review your order</h1>
            <p className="detail-meta">
              {currentUser
                ? `Signed in as ${currentUser.name}`
                : profileStatus === "loading"
                  ? "Loading your account..."
                  : "Sign in before payment to continue with this order."}
            </p>
          </div>

          {requiresSignIn ? (
            <div className="checkout-login-note">
              <strong>Sign in required</strong>
              <p>
                You added items successfully. Sign in now and we will bring you right back to payment.
              </p>
              <button
                className="buy-button"
                type="button"
                onClick={() => navigate("/signin?redirect=%2Fcheckout")}
              >
                Sign in to continue
              </button>
            </div>
          ) : null}

          <div className="checkout-list">
            {items.map((item) => (
              <div className="cart-line" key={item.id}>
                <img className="cart-thumb" src={getProductImage(item)} alt={item.name} />
                <div>
                  <h4>{item.name}</h4>
                  <small>Quantity: {item.quantity}</small>
                  <div className="detail-price">
                    <strong>{formatPriceInINR(item.price * item.quantity)}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="details-summary">
          <div>
            <span className="section-label">Order summary</span>
            <h1>{formatPriceInINR(total)}</h1>
          </div>

          <div className="spec-grid">
            <div className="spec-card">
              <span>Delivery</span>
              <strong>Free standard delivery</strong>
            </div>
            <div className="spec-card">
              <span>Payment</span>
              <strong>Cashfree card checkout demo</strong>
            </div>
            <div className="spec-card">
              <span>Returns</span>
              <strong>Easy replacement available</strong>
            </div>
          </div>

          <button
            className="buy-button"
            type="button"
            onClick={async () => {
              if (requiresSignIn) {
                navigate("/signin?redirect=%2Fcheckout");
                return;
              }

              try {
                await dispatch(placeOrder()).unwrap();
                await dispatch(fetchAccount());
                navigate("/account");
              } catch {
                // Toast feedback is handled inside the cart slice.
              }
            }}
          >
            {requiresSignIn ? "Sign in before payment" : "Place order"}
          </button>
          <button className="detail-button" type="button" onClick={() => dispatch(clearBuyNow())}>
            Clear buy now selection
          </button>
        </div>
      </section>
    </main>
  );
}
