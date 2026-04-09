import { createSlice } from "@reduxjs/toolkit";

function getPersistedEngagement() {
  if (typeof window === "undefined") {
    return {
      wishlist: [],
      recentlyViewed: [],
      reviewsByProduct: {},
    };
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem("amazon-engagement") || "{}");
    return {
      wishlist: parsed.wishlist || [],
      recentlyViewed: parsed.recentlyViewed || [],
      reviewsByProduct: parsed.reviewsByProduct || {},
    };
  } catch {
    return {
      wishlist: [],
      recentlyViewed: [],
      reviewsByProduct: {},
    };
  }
}

const persistedEngagement = getPersistedEngagement();

const engagementSlice = createSlice({
  name: "engagement",
  initialState: {
    wishlist: persistedEngagement.wishlist,
    recentlyViewed: persistedEngagement.recentlyViewed,
    reviewsByProduct: persistedEngagement.reviewsByProduct,
  },
  reducers: {
    toggleWishlist(state, action) {
      const exists = state.wishlist.some((item) => item.id === action.payload.id);
      if (exists) {
        state.wishlist = state.wishlist.filter((item) => item.id !== action.payload.id);
      } else {
        state.wishlist.unshift(action.payload);
        state.wishlist = state.wishlist.slice(0, 8);
      }
    },
    addRecentlyViewed(state, action) {
      state.recentlyViewed = [
        action.payload,
        ...state.recentlyViewed.filter((item) => item.id !== action.payload.id),
      ].slice(0, 8);
    },
    addReview(state, action) {
      const { productId, review } = action.payload;
      const existingReviews = state.reviewsByProduct[productId] || [];
      state.reviewsByProduct[productId] = [review, ...existingReviews];
    },
  },
});

export const { addRecentlyViewed, addReview, toggleWishlist } = engagementSlice.actions;
export const selectEngagement = (state) => state.engagement;
export const selectWishlistCount = (state) => state.engagement.wishlist.length;
export const selectIsWishlisted = (state, productId) =>
  state.engagement.wishlist.some((item) => item.id === productId);
export const selectReviewsForProduct = (state, productId) =>
  state.engagement.reviewsByProduct[productId] || [];

export default engagementSlice.reducer;
