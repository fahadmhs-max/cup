import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { StoreApplicationState, StoreApplicationStatus } from '../../types';

const initialState: StoreApplicationState = {
  status: 'none',
};

export const storeSlice = createSlice({
  name: 'store-slice',
  initialState,
  reducers: {
    setApplicationStatus: (
      state,
      action: PayloadAction<StoreApplicationStatus>,
    ) => {
      state.status = action.payload;
    },
    resetApplication: state => {
      state.status = 'none';
    },
  },
});

export const { setApplicationStatus, resetApplication } = storeSlice.actions;
