import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import { selectAuth } from "../features/auth/authSlice";
import { addCartItem, startBuyNow } from "../features/cart/cartSlice";
import {
  clearProductDetails,
  fetchProductDetails,
  selectCatalog,
  submitProductReview,
} from "../features/catalog/catalogSlice";
import {
  addRecentlyViewed,
  selectIsWishlisted,
  toggleWishlist,
} from "../features/engagement/engagementSlice";
import { formatPriceInINR } from "../lib/formatters";
import { getProductImage } from "../lib/productMedia";

export default function ProductDetailsPage() {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentProduct, detailStatus, relatedProducts, error } = useSelector(selectCatalog);
  const { currentUser } = useSelector(selectAuth);
  const isWishlisted = useSelector((state) => selectIsWishlisted(state, Number(productId)));
  const [reviewForm, setReviewForm] = useState({
    rating: "5",
    title: "",
    comment: "",
  });

  useEffect(() => {
    dispatch(fetchProductDetails(productId));

    return () => {
      dispatch(clearProductDetails());
    };
  }, [dispatch, productId]);

  useEffect(() => {
    if (currentProduct) {
      dispatch(addRecentlyViewed(currentProduct));
    }
  }, [currentProduct, dispatch]);

  if (detailStatus === "failed") {
    return (
      <main className="page-shell">
        <div className="empty-state">
          <h3>Product unavailable</h3>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  if (detailStatus === "loading" || !currentProduct) {
    return (
      <main className="page-shell">
        <div className="empty-state">
          <h3>Loading product details...</h3>
          <p>Fetching the selected item from the Django backend.</p>
        </div>
      </main>
    );
  }

  const reviews = currentProduct.reviews ?? [];

  return (
    <main className="page-shell">
      <p>
        <Link className="subtle-link" to="/">
          Back to home
        </Link>
      </p>

      <section className="details-layout">
        <div className="details-gallery">
          <img
            className="product-image large"
            src={getProductImage(currentProduct)}
            alt={currentProduct.name}
          />
        </div>

        <div className="details-summary">
          <div className="detail-topline">
            <span className="badge-pill">{currentProduct.badge}</span>
            <span className="stock-pill">{currentProduct.stock} in stock</span>
          </div>

          <div>
            <span className="meta-label">{currentProduct.brand}</span>
            <h1>{currentProduct.name}</h1>
            <p className="detail-meta">
              {currentProduct.category} · {currentProduct.rating} stars ·{" "}
              {currentProduct.review_count.toLocaleString()} ratings
            </p>
          </div>

          <div className="detail-price">
            <strong>{formatPriceInINR(currentProduct.price)}</strong>
            <span>{formatPriceInINR(currentProduct.original_price)}</span>
          </div>

          <ul className="highlight-list">
            {currentProduct.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>

          <div className="detail-actions">
            <button
              className="mini-button"
              type="button"
              onClick={() => dispatch(toggleWishlist(currentProduct))}
            >
              {isWishlisted ? "Wishlisted" : "Add to wishlist"}
            </button>
            <button
              className="buy-button"
              type="button"
              onClick={() => dispatch(addCartItem(currentProduct))}
            >
              Add to cart
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => {
                dispatch(startBuyNow(currentProduct));
                navigate("/checkout");
              }}
            >
              Buy now
            </button>
          </div>

          <div className="details-copy">
            <span className="section-label">Product details</span>
            <p>{currentProduct.description}</p>
            <p>{currentProduct.delivery_info}</p>
          </div>

          <div className="details-copy">
            <span className="section-label">About this item</span>
            <ul className="highlight-list">
              {currentProduct.feature_bullets.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </div>

          <div className="offers-panel">
            <span className="section-label">Offers</span>
            <ul className="highlight-list">
              {currentProduct.offers.map((offer) => (
                <li key={offer}>{offer}</li>
              ))}
            </ul>
          </div>

          <div className="spec-grid">
            {currentProduct.specifications.map((spec) => (
              <div className="spec-card" key={spec.label}>
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}
          </div>

          <div className="details-copy">
            <span className="section-label">Technical details</span>
          </div>
          <div className="spec-grid">
            {currentProduct.technical_details.map((spec) => (
              <div className="spec-card" key={`tech-${spec.label}`}>
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}
          </div>

          <div className="details-copy">
            <span className="section-label">Delivery and seller details</span>
          </div>
          <div className="spec-grid">
            {currentProduct.fulfilment_details.map((detail) => (
              <div className="spec-card" key={`fulfilment-${detail.label}`}>
                <span>{detail.label}</span>
                <strong>{detail.value}</strong>
              </div>
            ))}
          </div>

          <div className="details-copy">
            <span className="section-label">Purchase notes</span>
            <ul className="highlight-list">
              {currentProduct.purchase_notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="related-panel review-panel">
        <div className="catalog-header">
          <div>
            <span className="section-label">Customer reviews</span>
            <h2>Share your thoughts</h2>
          </div>
          <p>
            {currentProduct.rating} stars overall · {currentProduct.review_count.toLocaleString()} ratings
          </p>
        </div>

        <form
          className="review-form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!reviewForm.title.trim() || !reviewForm.comment.trim()) {
              return;
            }

            if (!currentUser) {
              navigate("/signin");
              return;
            }

            try {
              await dispatch(
                submitProductReview({
                  productId,
                  rating: Number(reviewForm.rating),
                  title: reviewForm.title.trim(),
                  comment: reviewForm.comment.trim(),
                }),
              ).unwrap();
            } catch {
              return;
            }
            setReviewForm({
              rating: "5",
              title: "",
              comment: "",
            });
          }}
        >
          <div className="review-grid">
            <label>
              <span className="meta-label">Your rating</span>
              <select
                value={reviewForm.rating}
                onChange={(event) =>
                  setReviewForm((current) => ({ ...current, rating: event.target.value }))
                }
              >
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
            </label>
            <label>
              <span className="meta-label">Review title</span>
              <input
                value={reviewForm.title}
                onChange={(event) =>
                  setReviewForm((current) => ({ ...current, title: event.target.value }))
                }
                placeholder="Summarize your experience"
              />
            </label>
          </div>
          <label>
            <span className="meta-label">Your review</span>
            <textarea
              value={reviewForm.comment}
              onChange={(event) =>
                setReviewForm((current) => ({ ...current, comment: event.target.value }))
              }
              placeholder="What did you like about this product?"
              rows={5}
            />
          </label>
          <button className="buy-button" type="submit">
            Submit review
          </button>
        </form>

        <div className="review-list">
          {reviews.length === 0 ? (
            <div className="empty-state">
              <h3>No customer reviews yet</h3>
              <p>Be the first shopper to write a review for this product.</p>
            </div>
          ) : (
            reviews.map((review) => (
              <article className="review-card" key={review.id}>
                <div className="detail-topline">
                  <strong>{review.author}</strong>
                  <span>{review.createdAt}</span>
                </div>
                <p className="review-stars">{`${review.rating} / 5 stars`}</p>
                <h3>{review.title}</h3>
                <p>{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="related-panel">
        <div className="catalog-header">
          <div>
            <span className="section-label">Related products</span>
            <h2>More in {currentProduct.category}</h2>
          </div>
        </div>
        <div className="related-grid">
          {relatedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
