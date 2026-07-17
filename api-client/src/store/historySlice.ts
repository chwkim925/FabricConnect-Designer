import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { HistoryItem } from '../types/api.types';

interface HistoryState {
  items: HistoryItem[];
}

const initialState: HistoryState = {
  items: []
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    addHistoryItem: (state, action: PayloadAction<Omit<HistoryItem, 'id' | 'timestamp'>>) => {
      const item: HistoryItem = {
        ...action.payload,
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString()
      };
      state.items.unshift(item);
      if (state.items.length > 500) {
        state.items = state.items.slice(0, 500);
      }
    },
    removeHistoryItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    starHistoryItem: (state, action: PayloadAction<string>) => {
      const item = state.items.find(item => item.id === action.payload);
      if (item) {
        item.starred = !item.starred;
      }
    },
    updateHistoryItemNotes: (state, action: PayloadAction<{ id: string; notes: string }>) => {
      const item = state.items.find(item => item.id === action.payload.id);
      if (item) {
        item.notes = action.payload.notes;
      }
    },
    clearHistory: (state) => {
      state.items = [];
    },
    loadHistoryFromLocalStorage: (state, action: PayloadAction<HistoryItem[]>) => {
      state.items = action.payload;
    }
  }
});

export const { addHistoryItem, removeHistoryItem, starHistoryItem, updateHistoryItemNotes, clearHistory, loadHistoryFromLocalStorage } = historySlice.actions;
export default historySlice.reducer;
