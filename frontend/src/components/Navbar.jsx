import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { selectCatalog, setPage } from "../features/catalog/catalogSlice";
import { openCart, selectCartCount } from "../features/cart/cartSlice";
import { selectAuth, signOutAccount } from "../features/auth/authSlice";

const FALLBACK_CATEGORIES = [
  "All",
  "Audio",
  "Computers",
  "Electronics",
  "Kitchen",
  "Home",
  "Fitness",
  "Outdoors",
  "Beauty",
  "Fashion",
  "Gaming",
];

function BrandIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="6.5" width="17" height="13" rx="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M8 10.5c.5-2.3 2-4 4-4s3.5 1.7 4 4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8.5 15.6c1.1 1 2.2 1.5 3.5 1.5 1.3 0 2.5-.5 3.6-1.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 4h2l2.2 9.3a1 1 0 0 0 1 .7h8.6a1 1 0 0 0 1-.8L20 7H7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="19" r="1.3" fill="currentColor" />
      <circle cx="17" cy="19" r="1.3" fill="currentColor" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 21s6-5.7 6-11a6 6 0 1 0-12 0c0 5.3 6 11 6 11Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="2.4" fill="currentColor" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Navbar({ theme, locationState, onLocationRequest, onThemeToggle }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const cartCount = useSelector(selectCartCount);
  const { currentUser } = useSelector(selectAuth);
  const { meta, selectedCategory } = useSelector(selectCatalog);
  const isLocationActive = locationState?.status === "granted";
  const categories = ["All", ...(meta?.categories ?? FALLBACK_CATEGORIES.slice(1))];
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    setSearchValue(searchParams.get("q") || "");
  }, [location.search]);

  function handleCategorySelect(category) {
    dispatch(setPage(1));
    navigate(category === "All" ? "/" : `/catalog/${category.toLowerCase().replace(/\s+/g, "-")}`);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmedValue = searchValue.trim();
    dispatch(setPage(1));
    navigate(trimmedValue ? `/search?q=${encodeURIComponent(trimmedValue)}` : "/search");
  }

  return (
    <header className="site-header">
      <div className="topbar topbar-main">
        <Link to="/" className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">
            <BrandIcon />
          </span>
          <span>
            <span className="brand-wordmark">amazon</span>
            <span className="brand-subtitle">
              {isLocationActive ? `Deliver to ${locationState.placeName}` : "Everyday shopping store"}
            </span>
          </span>
        </Link>

        <button
          className={`location-pill ${locationState?.status || "idle"}`}
          type="button"
          onClick={onLocationRequest}
        >
          <LocationIcon />
          <span>
            <strong>
              {isLocationActive
                ? locationState.placeName
                : locationState?.status === "loading"
                  ? "Locating..."
                  : "Choose your location"}
            </strong>
            <small>{locationState?.addressLine}</small>
          </span>
        </button>

        <form className="nav-search" onSubmit={handleSearchSubmit}>
          <div className="nav-search-scope">All</div>
          <input
            type="search"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search amazon for kitchen, gaming, speakers, decor, and more"
            aria-label="Search products"
          />
          <button type="submit" aria-label="Search">
            <SearchIcon />
          </button>
        </form>

        <div className="topbar-actions">
          {currentUser ? (
            <Link className="account-pill account-link" to="/account">
              <span>Hello, {currentUser.name.split(" ")[0]}</span>
              <strong>Account & Lists</strong>
            </Link>
          ) : (
            <Link className="theme-toggle account-link" to="/signin">
              <span>Hello, sign in</span>
              <strong>Account & Lists</strong>
            </Link>
          )}
          <button className="theme-toggle" type="button" onClick={onThemeToggle}>
            {theme === "light" ? "Dark mode" : "Light mode"}
          </button>
          {currentUser ? (
            <button className="theme-toggle" type="button" onClick={() => dispatch(signOutAccount())}>
              Sign out
            </button>
          ) : null}
          <button className="cart-toggle" type="button" onClick={() => dispatch(openCart())}>
            <CartIcon />
            <span>Cart</span>
            <span className="cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>

      <div className="topbar topbar-categories">
        <button className="category-menu-button" type="button">
          All
        </button>
        <nav className="category-links" aria-label="Product categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                (location.pathname === "/"
                && category === "All"
                && selectedCategory === "All")
                || (category !== "All"
                  && location.pathname === `/catalog/${category.toLowerCase().replace(/\s+/g, "-")}`)
                  ? "category-link active"
                  : "category-link"
              }
              onClick={() => handleCategorySelect(category)}
            >
              {category}
            </button>
          ))}
        </nav>
        <div className="subnav-highlight">
          <NavLink to="/">Home</NavLink>
          <a href="#wishlist">Wishlist</a>
          <a href="#recently-viewed">Recently viewed</a>
        </div>
      </div>
    </header>
  );
}
