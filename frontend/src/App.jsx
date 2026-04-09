// Import React hooks
import { useEffect, useRef, useState } from "react";

// Import Redux hooks to access global state
import { useDispatch, useSelector } from "react-redux";

// Import routing components
import { BrowserRouter, Route, Routes } from "react-router-dom";

// Import UI components
import CartDrawer from "./components/CartDrawer";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";

// Import Redux actions and selectors for cart
import {
  clearToast,
  closeCart,
  fetchCart,
  selectCart,
  syncGuestCart,
} from "./features/cart/cartSlice";

// Import Redux actions and selectors for authentication
import { fetchAccount, selectAuth } from "./features/auth/authSlice";

// Import pages
import CheckoutPage from "./pages/CheckoutPage";
import CatalogBrowsePage from "./pages/CatalogBrowsePage";
import HomePage from "./pages/HomePage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import AccountPage from "./pages/AccountPage";
import RegisterPage from "./pages/RegisterPage";
import SignInPage from "./pages/SignInPage";

const LIVE_LOCATION_STORAGE_KEY = "amazon-live-location";

function formatCoordinate(value, positiveLabel, negativeLabel) {
  const direction = value >= 0 ? positiveLabel : negativeLabel;
  return `${Math.abs(value).toFixed(2)}${direction}`;
}

function formatLocationLabel(latitude, longitude) {
  return `${formatCoordinate(latitude, "N", "S")}, ${formatCoordinate(longitude, "E", "W")}`;
}

function buildPlaceName(address, fallbackLabel) {
  return (
    address.city
    || address.town
    || address.village
    || address.suburb
    || address.county
    || fallbackLabel
    || "Current location"
  );
}

function buildAddressLine(address, fallbackLabel) {
  const parts = [
    address.road,
    address.suburb || address.neighbourhood,
    address.city || address.town || address.village,
    address.state,
    address.postcode,
    address.country,
  ].filter(Boolean);

  return parts.join(", ") || fallbackLabel;
}

async function reverseGeocodeLocation(latitude, longitude) {
  const endpoint = new URL("https://nominatim.openstreetmap.org/reverse");
  endpoint.search = new URLSearchParams({
    format: "jsonv2",
    lat: String(latitude),
    lon: String(longitude),
    zoom: "18",
    addressdetails: "1",
  }).toString();

  const response = await fetch(endpoint.toString(), {
    headers: {
      Accept: "application/json",
      "Accept-Language": typeof navigator !== "undefined" ? navigator.language : "en",
    },
  });

  if (!response.ok) {
    throw new Error("Reverse geocoding request failed.");
  }

  const data = await response.json();
  const fallbackLabel = data.display_name?.split(",")[0]?.trim() || "Current location";
  const address = data.address || {};

  return {
    placeName: buildPlaceName(address, fallbackLabel),
    addressLine: buildAddressLine(address, data.display_name || fallbackLabel),
    coordinatesLabel: formatLocationLabel(latitude, longitude),
  };
}

function getStoredLocationState() {
  if (typeof window === "undefined") {
    return {
      status: "idle",
      placeName: "Use live location",
      addressLine: "Turn on live location for more accurate delivery estimates.",
      coordinatesLabel: "",
    };
  }

  try {
    const stored = JSON.parse(window.localStorage.getItem(LIVE_LOCATION_STORAGE_KEY) || "null");
    if (typeof stored?.latitude === "number" && typeof stored?.longitude === "number") {
      const coordinatesLabel = formatLocationLabel(stored.latitude, stored.longitude);
      return {
        status: "granted",
        placeName: stored.placeName || coordinatesLabel,
        addressLine: stored.addressLine || "Live location enabled for local delivery estimates.",
        coordinatesLabel,
      };
    }
  } catch {
    // Ignore malformed storage and fall back to idle state.
  }

  return {
    status: "idle",
    placeName: "Use live location",
    addressLine: "Turn on live location for more accurate delivery estimates.",
    coordinatesLabel: "",
  };
}

function AppLayout() {
  const dispatch = useDispatch(); // Used to send actions to Redux

  // Get cart data from Redux store
  const { isOpen, toastMessage } = useSelector(selectCart);

  // Get authentication data (like token)
  const { token } = useSelector(selectAuth);
  const hydratedTokenRef = useRef("");

  // Theme state (light/dark)
  const [theme, setTheme] = useState(() => {
    // If no browser (just safety check)
    if (typeof window === "undefined") {
      return "light";
    }

    // Get saved theme from local storage or default to light
    return window.localStorage.getItem("amazon-theme") || "light";
  });
  const [locationState, setLocationState] = useState(getStoredLocationState);

  // Whenever theme changes → update HTML and save it
  useEffect(() => {
    document.documentElement.dataset.theme = theme; // apply theme
    window.localStorage.setItem("amazon-theme", theme); // save theme
  }, [theme]);

  // Handle toast message auto-clear after 2.2 seconds
  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      dispatch(clearToast()); // remove toast
    }, 2200);

    // Cleanup (important)
    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [dispatch, toastMessage]);

  // When user logs in (token exists), fetch user data + cart
  useEffect(() => {
    if (!token) {
      return;
    }

    if (hydratedTokenRef.current === token) {
      return;
    }

    hydratedTokenRef.current = token;

    const hydrateSession = async () => {
      await dispatch(fetchAccount()); // get user details
      const syncAction = await dispatch(syncGuestCart()); // move guest cart into account cart
      if (syncAction.meta.requestStatus === "rejected") {
        return;
      }
      await dispatch(fetchCart()); // get cart items
    };

    hydrateSession();
  }, [dispatch, token]);

  useEffect(() => {
    if (!token) {
      hydratedTokenRef.current = "";
    }
  }, [token]);

  function handleLocationRequest() {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setLocationState({
        status: "unsupported",
        placeName: "Location unavailable",
        addressLine: "This browser does not support live location.",
        coordinatesLabel: "",
      });
      return;
    }

    setLocationState({
      status: "loading",
      placeName: "Locating...",
      addressLine: "Checking your current position for nearby delivery updates.",
      coordinatesLabel: "",
    });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coordinatesLabel = formatLocationLabel(
          position.coords.latitude,
          position.coords.longitude,
        );

        try {
          const geocodedLocation = await reverseGeocodeLocation(
            position.coords.latitude,
            position.coords.longitude,
          );

          const nextState = {
            status: "granted",
            placeName: geocodedLocation.placeName,
            addressLine: geocodedLocation.addressLine,
            coordinatesLabel: geocodedLocation.coordinatesLabel,
          };

          window.localStorage.setItem(
            LIVE_LOCATION_STORAGE_KEY,
            JSON.stringify({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              placeName: geocodedLocation.placeName,
              addressLine: geocodedLocation.addressLine,
              updatedAt: Date.now(),
            }),
          );
          setLocationState(nextState);
        } catch {
          const nextState = {
            status: "granted",
            placeName: "Current location found",
            addressLine: "Address lookup is unavailable right now, but live delivery estimates are enabled.",
            coordinatesLabel,
          };

          window.localStorage.setItem(
            LIVE_LOCATION_STORAGE_KEY,
            JSON.stringify({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              placeName: nextState.placeName,
              addressLine: nextState.addressLine,
              updatedAt: Date.now(),
            }),
          );
          setLocationState(nextState);
        }
      },
      (error) => {
        setLocationState({
          status: "denied",
          placeName: "Location blocked",
          addressLine:
            error.code === 1
              ? "Allow location access in your browser to use live delivery estimates."
              : "We could not fetch your location right now. Please try again.",
          coordinatesLabel: "",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 600000,
      },
    );
  }

  return (
    <div className="app-frame">
      
      {/* Navbar with theme toggle */}
      <Navbar
        theme={theme}
        locationState={locationState}
        onLocationRequest={handleLocationRequest}
        onThemeToggle={() =>
          setTheme((currentTheme) =>
            currentTheme === "light" ? "dark" : "light"
          )
        }
      />

      {/* Cart drawer (sidebar) */}
      <CartDrawer
        isOpen={isOpen}
        onClose={() => dispatch(closeCart())}
      />

      {/* Toast notification */}
      <Toast message={toastMessage} />

      {/* Page routing */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog/:categorySlug" element={<CatalogBrowsePage />} />
        <Route path="/search" element={<CatalogBrowsePage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/products/:productId" element={<ProductDetailsPage />} />
      </Routes>
    </div>
  );
}

// Main App component
export default function App() {
  return (
    <BrowserRouter>
      {/* Wrap everything inside router */}
      <AppLayout />
    </BrowserRouter>
  );
}
