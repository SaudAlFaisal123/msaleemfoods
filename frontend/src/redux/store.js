import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../component/Dashboard/cart/cartslice';

export default configureStore({
  reducer: {
    cart: cartReducer,
  },
});