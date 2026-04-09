import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";
import catalogReducer from "../features/catalog/catalogSlice";
import cartReducer from "../features/cart/cartSlice";
import engagementReducer from "../features/engagement/engagementSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    catalog: catalogReducer,
    cart: cartReducer,
    engagement: engagementReducer,
  },
});

if (typeof window !== "undefined") {
  store.subscribe(() => {
    const { engagement } = store.getState();
    window.localStorage.setItem(
      "amazon-engagement",
      JSON.stringify({
        wishlist: engagement.wishlist,
        recentlyViewed: engagement.recentlyViewed,
        reviewsByProduct: engagement.reviewsByProduct,
      }),
    );
  });
}
