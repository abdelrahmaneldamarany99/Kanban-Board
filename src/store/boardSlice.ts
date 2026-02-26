import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { BoardState, TaskPriority } from '../types';

const initialState: BoardState = {
  searchQuery: '',
  filterPriority: 'all',
};

const boardSlice = createSlice({
  name: 'board',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setFilterPriority: (state, action: PayloadAction<TaskPriority | 'all'>) => {
      state.filterPriority = action.payload;
    },
  },
});

export const { setSearchQuery, setFilterPriority } = boardSlice.actions;
export default boardSlice.reducer;
