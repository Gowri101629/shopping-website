import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { api } from "../../lib/api";

function getErrorMessage(error, fallbackMessage) {
  return error.response?.data?.error || fallbackMessage;
}

export const fetchCatalogMeta = createAsyncThunk("catalog/fetchMeta", async () => {
  const response = await api.get("/catalog/");
  return response.data;
});

export const fetchProducts = createAsyncThunk(
  "catalog/fetchProducts",
  async ({ page, pageSize, category, search }) => {
    const response = await api.get("/products/", {
      params: {
        page,
        page_size: pageSize,
        category: category === "All" ? "" : category,
        search,
      },
    });
    return response.data;
  },
);

export const fetchProductDetails = createAsyncThunk(
  "catalog/fetchProductDetails",
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/products/${productId}/`);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "The product details could not be loaded."));
    }
  },
);

export const submitProductReview = createAsyncThunk(
  "catalog/submitProductReview",
  async ({ productId, rating, title, comment }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/products/${productId}/reviews/`, {
        rating,
        title,
        comment,
      });
      return response.data.product;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Could not submit your review."));
    }
  },
);

const catalogSlice = createSlice({
  name: "catalog",
  initialState: {
    meta: null,
    products: [],
    selectedCategory: "All",
    pagination: {
      page: 1,
      pageSize: 8,
      totalItems: 0,
      totalPages: 1,
      hasPrevious: false,
      hasNext: false,
    },
    status: "idle",
    metaStatus: "idle",
    detailStatus: "idle",
    currentProduct: null,
    relatedProducts: [],
    error: "",
  },
  reducers: {
    setCategory(state, action) {
      state.selectedCategory = action.payload;
      state.pagination.page = 1;
    },
    setPage(state, action) {
      state.pagination.page = action.payload;
    },
    setPageSize(state, action) {
      if (state.pagination.pageSize !== action.payload) {
        state.pagination.pageSize = action.payload;
        state.pagination.page = 1;
      }
    },
    clearProductDetails(state) {
      state.detailStatus = "idle";
      state.currentProduct = null;
      state.relatedProducts = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCatalogMeta.pending, (state) => {
        state.metaStatus = "loading";
      })
      .addCase(fetchCatalogMeta.fulfilled, (state, action) => {
        state.metaStatus = "succeeded";
        state.meta = action.payload;
      })
      .addCase(fetchCatalogMeta.rejected, (state) => {
        state.metaStatus = "failed";
      })
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = "";
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.products = action.payload.items;
        state.pagination = {
          page: action.payload.pagination.page,
          pageSize: action.payload.pagination.page_size,
          totalItems: action.payload.pagination.total_items,
          totalPages: action.payload.pagination.total_pages,
          hasPrevious: action.payload.pagination.has_previous,
          hasNext: action.payload.pagination.has_next,
        };
      })
      .addCase(fetchProducts.rejected, (state) => {
        state.status = "failed";
        state.error = "The storefront could not load products from the backend.";
      })
      .addCase(fetchProductDetails.pending, (state) => {
        state.detailStatus = "loading";
        state.error = "";
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.detailStatus = "succeeded";
        state.currentProduct = action.payload.product;
        state.relatedProducts = action.payload.related_products;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.detailStatus = "failed";
        state.error = action.payload;
      })
      .addCase(submitProductReview.fulfilled, (state, action) => {
        state.currentProduct = action.payload;
      })
      .addCase(submitProductReview.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearProductDetails, setCategory, setPage, setPageSize } = catalogSlice.actions;
export const selectCatalog = (state) => state.catalog;

export default catalogSlice.reducer;
