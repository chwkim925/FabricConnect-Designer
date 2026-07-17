import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ApiRequest, ApiResponse } from '../types/api.types';

interface RequestState {
  currentRequest: ApiRequest | null;
  currentResponse: ApiResponse | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: RequestState = {
  currentRequest: null,
  currentResponse: null,
  isLoading: false,
  error: null
};

const requestSlice = createSlice({
  name: 'request',
  initialState,
  reducers: {
    setCurrentRequest: (state, action: PayloadAction<ApiRequest>) => {
      state.currentRequest = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setResponse: (state, action: PayloadAction<ApiResponse>) => {
      state.currentResponse = action.payload;
      state.isLoading = false;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearResponse: (state) => {
      state.currentResponse = null;
      state.currentRequest = null;
    }
  }
});

export const { setCurrentRequest, setLoading, setResponse, setError, clearError, clearResponse } = requestSlice.actions;
export default requestSlice.reducer;
