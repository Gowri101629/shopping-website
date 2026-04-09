import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import { selectAuth } from "../features/auth/authSlice";
import { selectEngagement } from "../features/engagement/engagementSlice";
import { formatPriceInINR } from "../lib/formatters";
import { getProductImage } from "../lib/productMedia";

function OrderCard({ order }) {
  return (
    <article className="order-card">
      <div className="order-topline">
        <div>
          <span className="meta-label">Order placed</span>
          <strong>{order.placedAt}</strong>
        </div>
        <div>
          <span className="meta-label">Total</span>
          <strong>{formatPriceInINR(order.total)}</strong>
        </div>
        <div>
          <span className="meta-label">Order ID</span>
          <strong>{order.id}</strong>
        </div>
      </div>

      <div className="order-status-row">
        <span className="stock-pill">{order.status}</span>
        <p className="detail-meta">Expected by {order.deliveryEstimate}</p>
      </div>

      <div className="order-items">
        {order.items.map((item) => (
          <div className="order-item" key={`${order.id}-${item.id}`}>
            <img className="cart-thumb" src={getProductImage(item)} alt={item.name} />
            <div>
              <h4>{item.name}</h4>
              <small>Quantity: {item.quantity}</small>
              <p className="detail-meta">{item.delivery_info}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="order-actions">
        <button className="mini-button" type="button">
          Track package
        </button>
        <button className="mini-button" type="button">
          Buy again
        </button>
      </div>
    </article>
  );
}

export default function AccountPage() {
  const { currentUser } = useSelector(selectAuth);
  const { wishlist, recentlyViewed } = useSelector(selectEngagement);

  if (!currentUser) {
    return (
      <main className="page-shell auth-shell">
        <section className="auth-card">
          <span className="section-label">amazon</span>
          <h1>Your Account</h1>
          <p className="detail-meta">
            Sign in to see your orders, saved addresses, payment methods, and account settings.
          </p>
          <Link className="buy-button" to="/signin">
            Sign in
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <section className="account-hero">
        <div>
          <span className="section-label">Account & Lists</span>
          <h1>{currentUser.name}</h1>
          <p className="detail-meta">
            Manage your orders, addresses, payment methods, security settings, and shopping preferences.
          </p>
        </div>
        <div className="account-summary-grid">
          <div className="summary-card">
            <span>Orders</span>
            <strong>{currentUser.orders.length}</strong>
          </div>
          <div className="summary-card">
            <span>Addresses</span>
            <strong>{currentUser.addresses.length}</strong>
          </div>
          <div className="summary-card">
            <span>Wishlist</span>
            <strong>{wishlist.length}</strong>
          </div>
          <div className="summary-card">
            <span>Recently viewed</span>
            <strong>{recentlyViewed.length}</strong>
          </div>
        </div>
      </section>

      <section className="account-grid">
        <article className="account-panel" id="orders">
          <div className="catalog-header">
            <div>
              <span className="section-label">Your Orders</span>
              <h2>Previous orders</h2>
            </div>
          </div>

          {currentUser.orders.length === 0 ? (
            <div className="empty-state">
              <h3>No previous orders yet</h3>
              <p>Once you place an order, it will appear here with delivery and payment details.</p>
            </div>
          ) : (
            <div className="order-list">
              {currentUser.orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </article>

        <article className="account-panel">
          <div className="catalog-header">
            <div>
              <span className="section-label">Login & Security</span>
              <h2>Account details</h2>
            </div>
          </div>
          <div className="spec-grid">
            <div className="spec-card">
              <span>User ID</span>
              <strong>{currentUser.userId}</strong>
            </div>
            <div className="spec-card">
              <span>Email</span>
              <strong>{currentUser.email}</strong>
            </div>
            <div className="spec-card">
              <span>Phone</span>
              <strong>{currentUser.phone}</strong>
            </div>
            <div className="spec-card">
              <span>Password</span>
              <strong>Protected and encrypted</strong>
            </div>
          </div>
        </article>

        <article className="account-panel">
          <div className="catalog-header">
            <div>
              <span className="section-label">Your Addresses</span>
              <h2>Saved delivery locations</h2>
            </div>
          </div>
          <div className="spec-grid">
            {currentUser.addresses.map((address) => (
              <div className="spec-card" key={address.id}>
                <span>{address.label}</span>
                <strong>{address.name}</strong>
                <p className="detail-meta">
                  {address.line1}
                  <br />
                  {address.line2}
                  <br />
                  {address.phone}
                </p>
              </div>
            ))}
          </div>
        </article>

        <article className="account-panel">
          <div className="catalog-header">
            <div>
              <span className="section-label">Payment Options</span>
              <h2>Cards and UPI</h2>
            </div>
          </div>
          <div className="spec-grid">
            {currentUser.paymentMethods.map((method) => (
              <div className="spec-card" key={method.id}>
                <span>{method.label}</span>
                <strong>{method.type}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="account-panel">
          <div className="catalog-header">
            <div>
              <span className="section-label">Membership</span>
              <h2>{currentUser.membership.plan}</h2>
            </div>
          </div>
          <p className="detail-meta">{currentUser.membership.renewal}</p>
          <ul className="highlight-list">
            {currentUser.membership.perks.map((perk) => (
              <li key={perk}>{perk}</li>
            ))}
          </ul>
        </article>

        <article className="account-panel">
          <div className="catalog-header">
            <div>
              <span className="section-label">Shopping Tools</span>
              <h2>Quick access</h2>
            </div>
          </div>
          <div className="quick-links-grid">
            <Link className="mini-panel" to="/checkout">
              Continue checkout
            </Link>
            <Link className="mini-panel" to="/">
              Browse deals
            </Link>
            <Link className="mini-panel" to="/account#orders">
              View orders
            </Link>
            <Link className="mini-panel" to="/signin">
              Login & security
            </Link>
          </div>
        </article>
      </section>
    </main>
  );
}
