import { startTransition, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import { selectEngagement } from "../features/engagement/engagementSlice";
import {
  fetchCatalogMeta,
  fetchProducts,
  selectCatalog,
  setCategory,
  setPage,
} from "../features/catalog/catalogSlice";
import { getProductImage } from "../lib/productMedia";

const PROMO_MESSAGES = [
  "Fresh electronics deals across audio, gaming, and home setups",
  "Green Week savings on kitchen upgrades, decor, and wellness essentials",
  "Prime-inspired fast delivery demos available on top-rated picks",
  "Trending launches refreshed daily across beauty, fashion, and outdoors",
];

function getVisiblePageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, "end-ellipsis", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [1, "start-ellipsis", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "start-ellipsis", currentPage - 1, currentPage, currentPage + 1, "end-ellipsis", totalPages];
}

export default function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    meta,
    products,
    pagination,
    selectedCategory,
    status,
    metaStatus,
    error,
  } = useSelector(selectCatalog);
  const { wishlist, recentlyViewed } = useSelector(selectEngagement);
  const [activeAdIndex, setActiveAdIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchCatalogMeta());
  }, [dispatch]);

  useEffect(() => {
    startTransition(() => {
      dispatch(setCategory("All"));
      dispatch(setPage(1));
    });
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchProducts({
        page: pagination.page,
        category: selectedCategory,
        search: "",
      }),
    );
  }, [dispatch, pagination.page, selectedCategory]);

  useEffect(() => {
    const slideCount = (meta?.featured_products ?? []).length;
    if (slideCount <= 1) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveAdIndex((current) => (current + 1) % slideCount);
    }, 3200);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [meta?.featured_products]);

  const categories = ["All", ...(meta?.categories ?? [])];
  const featuredProducts = meta?.featured_products ?? [];
  const hero = meta?.hero;
  const activeHeroProduct = featuredProducts[activeAdIndex] || featuredProducts[0];
  const pageNumbers = getVisiblePageItems(pagination.page, pagination.totalPages || 1);
  const currentRangeStart = pagination.totalItems === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1;
  const currentRangeEnd = Math.min(pagination.page * pagination.pageSize, pagination.totalItems);
  const movingAdCards = [...featuredProducts, ...products.slice(0, 5)];

  function handlePageChange(page) {
    startTransition(() => {
      dispatch(setPage(page));
    });
  }

  return (
    <main className="page-shell storefront-home">
      <section className="promo-marquee" aria-label="Promotions">
        <div className="promo-track">
          {[...PROMO_MESSAGES, ...PROMO_MESSAGES].map((message, index) => (
            <span key={`${message}-${index}`}>{message}</span>
          ))}
        </div>
      </section>

      <section className="hero-section amazon-home-hero">
        <div className="hero-copy home-hero-copy">
          <span className="hero-eyebrow">{hero?.eyebrow ?? "amazon storefront"}</span>
          <h1>{hero?.title ?? "Discover the next thing for your home, desk, and daily routine."}</h1>
          <p>
            {hero?.subtitle ?? "Shop curated launches, daily picks, and top rated finds with a storefront inspired by the Amazon browsing experience."}
          </p>

          <div className="hero-actions-row">
            <a className="buy-button" href="#catalog">
              Shop deals
            </a>
            {activeHeroProduct ? (
              <Link className="detail-button" to={`/products/${activeHeroProduct.id}`}>
                View featured item
              </Link>
            ) : null}
          </div>

          <div className="hero-stats">
            <div>
              <span>Location aware</span>
              <strong>Readable delivery address</strong>
            </div>
            <div>
              <span>Daily refresh</span>
              <strong>Moving ad panels and promos</strong>
            </div>
            <div>
              <span>Category browsing</span>
              <strong>Lower nav for quick shopping</strong>
            </div>
          </div>
        </div>

        <div className="hero-panel carousel-shell">
          <div className="carousel-stage">
            <div
              className="carousel-track"
              style={{ transform: `translateX(-${activeAdIndex * 100}%)` }}
            >
              {featuredProducts.map((product) => (
                <article className="carousel-slide" key={product.id}>
                  <div className="carousel-badge-row">
                    <span className="badge-pill">{product.badge}</span>
                    <span className="stock-pill">{product.category}</span>
                  </div>
                  <div className="carousel-content">
                    <div className="carousel-text">
                      <p>{product.brand}</p>
                      <h2>{product.name}</h2>
                      <small>{product.delivery_info}</small>
                    </div>
                    <img src={getProductImage(product)} alt={product.name} />
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="carousel-dots">
            {featuredProducts.map((product, index) => (
              <button
                key={product.id}
                type="button"
                className={index === activeAdIndex ? "carousel-dot active" : "carousel-dot"}
                onClick={() => setActiveAdIndex(index)}
                aria-label={`Show ad ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="ad-river" aria-label="Animated deals">
        <div className="ad-river-track">
          {[...movingAdCards, ...movingAdCards].map((product, index) => (
            <Link className="ad-tile" to={`/products/${product.id}`} key={`moving-${product.id}-${index}`}>
              <img src={getProductImage(product)} alt={product.name} />
              <div>
                <strong>{product.name}</strong>
                <span>{product.badge}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="category-chip-strip">
        {categories.map((category) => (
          <button
            key={category}
            className={category === selectedCategory ? "shelf-pill active" : "shelf-pill"}
            type="button"
            onClick={() =>
              navigate(
                category === "All"
                  ? "/"
                  : `/catalog/${category.toLowerCase().replace(/\s+/g, "-")}`,
              )
            }
          >
            {category}
          </button>
        ))}
      </section>

      <section className="content-layout storefront-layout">
        <aside className="info-panel">
          <div className="panel-heading">
            <span>Shopping highlights</span>
            <strong>Amazon-inspired shelves with calmer green and beige styling</strong>
          </div>

          <div className="pagination-details">
            <div>
              <span>Trending now</span>
              <strong>{featuredProducts.length} promoted products</strong>
            </div>
            <div>
              <span>Recently viewed</span>
              <strong>{recentlyViewed.length} products saved</strong>
            </div>
            <div>
              <span>Wishlist</span>
              <strong>{wishlist.length} products shortlisted</strong>
            </div>
          </div>

          <div className="panel-heading info-panel-copy">
            <span>Fast browsing</span>
            <strong>Browse by category and move through the catalog page by page.</strong>
          </div>
        </aside>

        <section className="catalog-panel" id="catalog">
          <div className="catalog-header">
            <div>
              <span className="section-label">Product grid</span>
              <h2>Browse products on the home page</h2>
            </div>
            <p>
              {selectedCategory === "All" ? "All categories" : selectedCategory}
              {" · "}
              {pagination.totalItems} matching products
            </p>
          </div>

          <div className="pagination-summary">
            <span>
              Showing {currentRangeStart}-{currentRangeEnd} of {pagination.totalItems}
            </span>
            <strong>{pagination.pageSize} products per page</strong>
          </div>

          {(metaStatus === "loading" || status === "loading") && (
            <div className="empty-state">
              <h3>Loading catalog...</h3>
              <p>Fetching products from backend.</p>
            </div>
          )}

          {status === "failed" && (
            <div className="empty-state">
              <h3>Catalog unavailable</h3>
              <p>{error}</p>
            </div>
          )}

          {status === "succeeded" && products.length === 0 && (
            <div className="empty-state">
              <h3>No products found</h3>
              <p>Try another category or search term from the header.</p>
            </div>
          )}

          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="pagination-bar">
            <button
              type="button"
              className="pagination-button"
              disabled={!pagination.hasPrevious}
              onClick={() => handlePageChange(pagination.page - 1)}
            >
              Previous
            </button>

            <div className="pagination-numbers">
              {pageNumbers.map((pageNumber) =>
                typeof pageNumber === "number" ? (
                  <button
                    key={pageNumber}
                    type="button"
                    className={pageNumber === pagination.page ? "page-number active" : "page-number"}
                    onClick={() => handlePageChange(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ) : (
                  <span className="pagination-ellipsis" key={`${pageNumber}-${pagination.page}`}>
                    ...
                  </span>
                ),
              )}
            </div>

            <button
              type="button"
              className="pagination-button"
              disabled={!pagination.hasNext}
              onClick={() => handlePageChange(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        </section>
      </section>

      {wishlist.length > 0 && (
        <section className="catalog-panel shelf-section" id="wishlist">
          <div className="catalog-header">
            <span className="section-label">Wishlist</span>
            <h2>Saved for later</h2>
          </div>
          <div className="product-grid">
            {wishlist.map((product) => (
              <ProductCard key={`wishlist-${product.id}`} product={product} />
            ))}
          </div>
        </section>
      )}

      {recentlyViewed.length > 0 && (
        <section className="catalog-panel shelf-section" id="recently-viewed">
          <div className="catalog-header">
            <span className="section-label">Recently viewed</span>
            <h2>Pick up where you left off</h2>
          </div>
          <div className="product-grid">
            {recentlyViewed.map((product) => (
              <ProductCard key={`recent-${product.id}`} product={product} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
