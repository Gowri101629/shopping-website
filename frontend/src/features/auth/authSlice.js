import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  api,
  clearAuthToken,
  getStoredAuthToken,
  persistAuthToken,
} from "../../lib/api";

function getErrorMessage(error, fallbackMessage) {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }

  if (!error.response) {
    return "Could not reach the backend. Make sure the Django server and PostgreSQL are running.";
  }

  if (error.response.status >= 500) {
    return "The backend could not complete sign in right now. Please check that Django and PostgreSQL are running correctly.";
  }

  return fallbackMessage;
}

export const registerAccount = createAsyncThunk(
  "auth/registerAccount",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/register/", payload);
      persistAuthToken(response.data.token);
      return response.data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Could not create your account."));
    }
  },
);

export const signInAccount = createAsyncThunk(
  "auth/signInAccount",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/signin/", payload);
      persistAuthToken(response.data.token);
      return response.data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Could not sign you in."));
    }
  },
);

export const fetchAccount = createAsyncThunk(
  "auth/fetchAccount",
  async (_, { rejectWithValue }) => {
    if (!getStoredAuthToken()) {
      return null;
    }

    try {
      const response = await api.get("/account/");
      return response.data.user;
    } catch (error) {
      clearAuthToken();
      return rejectWithValue(getErrorMessage(error, "Your session has expired."));
    }
  },
);

export const signOutAccount = createAsyncThunk("auth/signOutAccount", async () => {
  try {
    await api.post("/auth/signout/");
  } finally {
    clearAuthToken();
  }
  return true;
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: getStoredAuthToken(),
    currentUser: null,
    status: "idle",
    profileStatus: "idle",
    error: "",
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(registerAccount.pending, (state) => {
        state.status = "loading";
        state.error = "";
      })
      .addCase(registerAccount.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.token = getStoredAuthToken();
        state.currentUser = action.payload;
      })
      .addCase(registerAccount.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(signInAccount.pending, (state) => {
        state.status = "loading";
        state.error = "";
      })
      .addCase(signInAccount.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.token = getStoredAuthToken();
        state.currentUser = action.payload;
      })
      .addCase(signInAccount.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchAccount.pending, (state) => {
        state.profileStatus = "loading";
      })
      .addCase(fetchAccount.fulfilled, (state, action) => {
        state.profileStatus = action.payload ? "succeeded" : "idle";
        state.currentUser = action.payload;
        state.token = getStoredAuthToken();
      })
      .addCase(fetchAccount.rejected, (state, action) => {
        state.profileStatus = "failed";
        state.currentUser = null;
        state.token = "";
        state.error = action.payload;
      })
      .addCase(signOutAccount.fulfilled, (state) => {
        state.token = "";
        state.currentUser = null;
        state.status = "idle";
        state.profileStatus = "idle";
        state.error = "";
      });
  },
});

export const selectAuth = (state) => state.auth;

export default authSlice.reducer;
