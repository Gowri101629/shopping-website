import { startTransition, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams, useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import {
  fetchCatalogMeta,
  fetchProducts,
  selectCatalog,
  setCategory,
  setPage,
} from "../features/catalog/catalogSlice";

function slugToCategory(slug) {
  if (!slug) {
    return "All";
  }

  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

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

export default function CatalogBrowsePage() {
  const dispatch = useDispatch();
  const { categorySlug } = useParams();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q")?.trim() || "";
  const isSearchPage = !categorySlug;
  const routeCategory = slugToCategory(categorySlug);
  const {
    meta,
    products,
    pagination,
    selectedCategory,
    status,
    metaStatus,
    error,
  } = useSelector(selectCatalog);

  useEffect(() => {
    dispatch(fetchCatalogMeta());
  }, [dispatch]);

  useEffect(() => {
    startTransition(() => {
      dispatch(setCategory(isSearchPage ? "All" : routeCategory));
      dispatch(setPage(1));
    });
  }, [dispatch, isSearchPage, routeCategory, searchQuery]);

  useEffect(() => {
    dispatch(
      fetchProducts({
        page: pagination.page,
        category: isSearchPage ? "All" : selectedCategory,
        search: searchQuery,
      }),
    );
  }, [dispatch, isSearchPage, pagination.page, searchQuery, selectedCategory]);

  const pageNumbers = getVisiblePageItems(pagination.page, pagination.totalPages || 1);
  const currentRangeStart = pagination.totalItems === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1;
  const currentRangeEnd = Math.min(pagination.page * pagination.pageSize, pagination.totalItems);
  const pageTitle = isSearchPage
    ? `Search results for "${searchQuery || "All products"}"`
    : `${routeCategory} catalog`;
  const pageSubtitle = isSearchPage
    ? "Products matching your search are shown here on a dedicated page."
    : `Browse all products inside the ${routeCategory} category on this separate catalog page.`;
  const relatedCategories = useMemo(
    () => ["All", ...(meta?.categories ?? [])].filter((category) => category !== selectedCategory),
    [meta?.categories, selectedCategory],
  );

  function handlePageChange(page) {
    startTransition(() => {
      dispatch(setPage(page));
    });
  }

  return (
    <main className="page-shell browse-page-shell">
      <section className="catalog-panel browse-hero">
        <div>
          <span className="section-label">{isSearchPage ? "Search page" : "Category page"}</span>
          <h1>{pageTitle}</h1>
          <p className="detail-meta">{pageSubtitle}</p>
        </div>

        <div className="browse-hero-actions">
          <Link className="detail-button" to="/">
            Back to home
          </Link>
          {!isSearchPage ? (
            <span className="badge-pill">{pagination.totalItems} products in this catalog</span>
          ) : (
            <span className="badge-pill">{pagination.totalItems} products found</span>
          )}
        </div>
      </section>

      <section className="content-layout browse-layout">
        <aside className="info-panel">
          <div className="panel-heading">
            <span>Explore more</span>
            <strong>Open other catalogs directly from here</strong>
          </div>
          <div className="related-category-list">
            {relatedCategories.map((category) => (
              <Link
                className="mini-panel"
                key={category}
                to={category === "All" ? "/" : `/catalog/${category.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {category}
              </Link>
            ))}
          </div>
        </aside>

        <section className="catalog-panel">
          <div className="catalog-header">
            <div>
              <span className="section-label">Results</span>
              <h2>{isSearchPage ? "Matching products" : `${routeCategory} products`}</h2>
            </div>
            <p>
              Showing {currentRangeStart}-{currentRangeEnd} of {pagination.totalItems}
            </p>
          </div>

          {(metaStatus === "loading" || status === "loading") && (
            <div className="empty-state">
              <h3>Loading products...</h3>
              <p>Fetching the selected catalog from backend.</p>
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
              <p>Try a different search term or open another catalog.</p>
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
    </main>
  );
}
