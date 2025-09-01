import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import productsReducer from '../features/products/productsSlice';
import salesReducer from '../features/sales/salesSlice';
import expensesReducer from '../features/expenses/expensesSlice';
import settingsReducer from '../features/settings/settingsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    sales: salesReducer,
    expenses: expensesReducer,
    settings: settingsReducer,
  },
});