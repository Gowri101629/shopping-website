import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { signOutAccount } from "../auth/authSlice";
import { api, getStoredAuthToken } from "../../lib/api";

const BUY_NOW_STORAGE_KEY = "amazon-buy-now";
const GUEST_CART_STORAGE_KEY = "amazon-guest-cart";

function getPersistedBuyNowItem() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return JSON.parse(window.localStorage.getItem(BUY_NOW_STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function persistBuyNowItem(item) {
  if (typeof window === "undefined") {
    return;
  }

  if (item) {
    window.localStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(item));
  } else {
    window.localStorage.removeItem(BUY_NOW_STORAGE_KEY);
  }
}

function getPersistedGuestCart() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return JSON.parse(window.localStorage.getItem(GUEST_CART_STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function persistGuestCart(items) {
  if (typeof window === "undefined") {
    return;
  }

  if (items.length > 0) {
    window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
  } else {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  }
}

function getErrorMessage(error, fallbackMessage) {
  return error.response?.data?.error || fallbackMessage;
}

export const fetchCart = createAsyncThunk("cart/fetchCart", async () => {
  if (!getStoredAuthToken()) {
    return getPersistedGuestCart();
  }

  const response = await api.get("/cart/");
  persistGuestCart([]);
  return response.data.items;
});

export const syncGuestCart = createAsyncThunk("cart/syncGuestCart", async () => {
  if (!getStoredAuthToken()) {
    return [];
  }

  const guestItems = getPersistedGuestCart();

  if (guestItems.length === 0) {
    return [];
  }

  for (const item of guestItems) {
    await api.post("/cart/add/", {
      product_id: item.id,
      quantity: item.quantity,
    });
  }

  persistGuestCart([]);
  return [];
});

export const addCartItem = createAsyncThunk(
  "cart/addCartItem",
  async (product, { getState, rejectWithValue }) => {
    if (!getStoredAuthToken()) {
      if (!product?.id) {
        return rejectWithValue("Please reopen the product and try adding it again.");
      }

      const items = getState().cart.items;
      const existingItem = items.find((item) => item.id === product.id);
      const nextItems = existingItem
        ? items.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...items, { ...product, quantity: 1 }];
      persistGuestCart(nextItems);
      return nextItems;
    }

    try {
      const response = await api.post("/cart/add/", {
        product_id: product.id,
        quantity: 1,
      });
      return response.data.items;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Could not add this item to cart."));
    }
  },
);

export const setCartItemQuantity = createAsyncThunk(
  "cart/setCartItemQuantity",
  async ({ productId, quantity }, { getState, rejectWithValue }) => {
    if (!getStoredAuthToken()) {
      const nextItems = getState()
        .cart.items.map((item) =>
          item.id === productId ? { ...item, quantity } : item,
        )
        .filter((item) => item.quantity > 0);
      persistGuestCart(nextItems);
      return nextItems;
    }

    try {
      const response = await api.post("/cart/set/", {
        product_id: productId,
        quantity,
      });
      return response.data.items;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Could not update cart quantity."));
    }
  },
);

export const removeCartItem = createAsyncThunk(
  "cart/removeCartItem",
  async (productId, { getState, rejectWithValue }) => {
    if (!getStoredAuthToken()) {
      const nextItems = getState().cart.items.filter((item) => item.id !== productId);
      persistGuestCart(nextItems);
      return nextItems;
    }

    try {
      const response = await api.post("/cart/remove/", {
        product_id: productId,
      });
      return response.data.items;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Could not remove the cart item."));
    }
  },
);

export const placeOrder = createAsyncThunk(
  "cart/placeOrder",
  async (_, { getState, rejectWithValue }) => {
    if (!getStoredAuthToken()) {
      return rejectWithValue("Sign in to place your order.");
    }

    const state = getState();
    const source = state.cart.buyNowItem ? "buy_now" : "cart";
    const items = state.cart.buyNowItem
      ? [{ id: state.cart.buyNowItem.id, quantity: state.cart.buyNowItem.quantity || 1 }]
      : state.cart.items.map((item) => ({ id: item.id, quantity: item.quantity }));

    if (items.length === 0) {
      return rejectWithValue("No items are ready for checkout.");
    }

    try {
      const response = await api.post("/orders/create/", {
        source,
        items,
      });
      return {
        order: response.data.order,
        source,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Could not place your order."));
    }
  },
);

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: getPersistedGuestCart(),
    buyNowItem: getPersistedBuyNowItem(),
    isOpen: false,
    toastMessage: "",
    status: "idle",
    error: "",
  },
  reducers: {
    startBuyNow(state, action) {
      state.buyNowItem = { ...action.payload, quantity: 1 };
      state.toastMessage = `Proceeding to buy ${action.payload.name}`;
      persistBuyNowItem(state.buyNowItem);
    },
    clearBuyNow(state) {
      state.buyNowItem = null;
      persistBuyNowItem(null);
    },
    openCart(state) {
      state.isOpen = true;
    },
    closeCart(state) {
      state.isOpen = false;
    },
    clearToast(state) {
      state.toastMessage = "";
    },
    clearCartSession(state) {
      state.items = [];
      state.buyNowItem = null;
      state.isOpen = false;
      persistBuyNowItem(null);
      persistGuestCart([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addCartItem.fulfilled, (state, action) => {
        state.items = action.payload;
        state.toastMessage = getStoredAuthToken()
          ? "Item added to cart"
          : "Item added to cart. Sign in when you are ready to pay.";
      })
      .addCase(addCartItem.rejected, (state, action) => {
        state.toastMessage = action.payload;
      })
      .addCase(setCartItemQuantity.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(setCartItemQuantity.rejected, (state, action) => {
        state.toastMessage = action.payload;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.toastMessage = action.payload;
      })
      .addCase(placeOrder.pending, (state) => {
        state.status = "loading";
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.toastMessage = "Order placed successfully";
        if (action.payload.source === "buy_now") {
          state.buyNowItem = null;
          persistBuyNowItem(null);
        } else {
          state.items = [];
        }
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = "failed";
        state.toastMessage = action.payload;
      })
      .addCase(signOutAccount.fulfilled, (state) => {
        state.items = [];
        state.buyNowItem = null;
        state.isOpen = false;
        state.toastMessage = "";
        persistBuyNowItem(null);
        persistGuestCart([]);
      });
  },
});

export const {
  clearBuyNow,
  clearCartSession,
  clearToast,
  closeCart,
  openCart,
  startBuyNow,
} = cartSlice.actions;

export const selectCart = (state) => state.cart;
export const selectCartCount = (state) =>
  state.cart.items.reduce((count, item) => count + item.quantity, 0);
export const selectCartQuantityById = (state, productId) =>
  state.cart.items.find((item) => item.id === productId)?.quantity || 0;
export const selectCheckoutItems = (state) =>
  state.cart.buyNowItem ? [state.cart.buyNowItem] : state.cart.items;

export default cartSlice.reducer;
