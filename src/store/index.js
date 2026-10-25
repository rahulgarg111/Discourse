import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import communityReducer from './communitySlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    community: communityReducer,
  },
});
