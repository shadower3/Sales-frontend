import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../utils/axios';

// Async thunks
export const fetchExpenses = createAsyncThunk(
  'expenses/fetchExpenses',
  async ({ startDate, endDate } = {}, { rejectWithValue }) => {
    try {
      console.log('Fetching expenses with params:', { startDate, endDate });
      const params = {};
      if (startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }
      const response = await axios.get('/expenses', { params });
      console.log('Expenses fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching expenses:', error);
      return rejectWithValue(error.error || 'Failed to fetch expenses');
    }
  }
);

export const addExpense = createAsyncThunk(
  'expenses/addExpense',
  async (expenseData, { rejectWithValue }) => {
    try {
      console.log('Adding expense with data:', expenseData);
      const response = await axios.post('/expenses', expenseData);
      console.log('Expense added successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error adding expense:', error);
      return rejectWithValue(error.error || 'Failed to add expense');
    }
  }
);

export const updateExpense = createAsyncThunk(
  'expenses/updateExpense',
  async ({ id, ...updates }, { rejectWithValue }) => {
    try {
      console.log('Updating expense with id:', id, 'and updates:', updates);
      const response = await axios.put(`/expenses/${id}`, updates);
      console.log('Expense updated successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error updating expense:', error);
      return rejectWithValue(error.error || 'Failed to update expense');
    }
  }
);

export const deleteExpense = createAsyncThunk(
  'expenses/deleteExpense',
  async (id, { rejectWithValue }) => {
    try {
      console.log('Deleting expense with id:', id);
      await axios.delete(`/expenses/${id}`);
      console.log('Expense deleted successfully');
      return id;
    } catch (error) {
      console.error('Error deleting expense:', error);
      return rejectWithValue(error.error || 'Failed to delete expense');
    }
  }
);

const initialState = {
  expenses: [],
  status: 'idle',
  error: null,
  selectedExpense: null,
  expenseCategories: [
    'Utilities',
    'Rent',
    'Salaries',
    'Supplies',
    'Marketing',
    'Maintenance',
    'Others'
  ]
};

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setSelectedExpense: (state, action) => {
      state.selectedExpense = action.payload;
    },
    clearSelectedExpense: (state) => {
      state.selectedExpense = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.expenses = action.payload;
        state.error = null;
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })
      .addCase(addExpense.fulfilled, (state, action) => {
        state.expenses.unshift(action.payload);
        state.error = null;
      })
      .addCase(addExpense.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      })
      .addCase(updateExpense.fulfilled, (state, action) => {
        const index = state.expenses.findIndex(exp => exp._id === action.payload._id);
        if (index !== -1) {
          state.expenses[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(updateExpense.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      })
      .addCase(deleteExpense.fulfilled, (state, action) => {
        state.expenses = state.expenses.filter(exp => exp._id !== action.payload);
        state.error = null;
      })
      .addCase(deleteExpense.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      });
  }
});

export const { setSelectedExpense, clearSelectedExpense } = expenseSlice.actions;

export default expenseSlice.reducer;
