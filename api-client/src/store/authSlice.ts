import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthTokens, User } from '../types/api.types';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  tokenExpiresAt: number | null;
}

const initialState: AuthState = {
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  tokenExpiresAt: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    loginSuccess: (state, action: PayloadAction<{ user: User; tokens: AuthTokens }>) => {
      state.user = action.payload.user;
      state.tokens = action.payload.tokens;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;

      if (action.payload.tokens.expiresIn) {
        state.tokenExpiresAt = Date.now() + (action.payload.tokens.expiresIn * 1000);
      }
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
    },
    logout: (state) => {
      state.user = null;
      state.tokens = null;
      state.isAuthenticated = false;
      state.tokenExpiresAt = null;
      state.error = null;
    },
    updateTokens: (state, action: PayloadAction<AuthTokens>) => {
      state.tokens = action.payload;
      if (action.payload.expiresIn) {
        state.tokenExpiresAt = Date.now() + (action.payload.expiresIn * 1000);
      }
    },
    initializeAuth: (state, action: PayloadAction<{ user: User; tokens: AuthTokens; expiresAt: number } | null>) => {
      if (action.payload) {
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
        state.isAuthenticated = true;
        state.tokenExpiresAt = action.payload.expiresAt;
      } else {
        state.user = null;
        state.tokens = null;
        state.isAuthenticated = false;
        state.tokenExpiresAt = null;
      }
    }
  }
});

export const { setLoading, setError, loginSuccess, loginFailure, logout, updateTokens, initializeAuth } = authSlice.actions;
export default authSlice.reducer;
