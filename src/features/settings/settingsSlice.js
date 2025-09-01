import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../utils/axios';

// Async thunks
export const fetchUserSettings = createAsyncThunk(
  'settings/fetchUserSettings',
  async (_, { rejectWithValue, getState }) => {
    try {
      const response = await axiosInstance.get('/user/settings');
      return response.data;
    } catch (error) {
      // If API doesn't exist yet, return user data from auth state
      const { auth } = getState();
      if (auth.user) {
        return {
          username: auth.user.username || '',
          email: auth.user.email || '',
          firstName: auth.user.firstName || '',
          lastName: auth.user.lastName || '',
          phone: auth.user.phone || '',
        };
      }
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch settings');
    }
  }
);

export const updateUserSettings = createAsyncThunk(
  'settings/updateUserSettings',
  async (settings, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put('/user/settings', settings);
      return response.data;
    } catch (error) {
      // For now, just return the settings as if they were saved
      // Remove this when you have a real API
      console.warn('Settings API not implemented, simulating save');
      return settings;
    }
  }
);

const initialState = {
  // Profile settings
  username: '',
  email: '',
  firstName: '',
  lastName: '',
  phone: '',
  
  // Security settings
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
  twoFactorEnabled: false,
  
  // App preferences
  currency: 'GHS',
  dateFormat: 'DD/MM/YYYY',
  timezone: 'GMT',
  language: 'en',
  
  // Notifications
  emailNotifications: true,
  pushNotifications: true,
  salesAlerts: true,
  lowStockAlerts: true,
  
  // Business settings
  companyName: '',
  taxRate: 0,
  address: '',
  
  // Display settings
  itemsPerPage: 10,
  defaultView: 'grid',
  
  // State management
  isLoading: false,
  error: null,
  hasUnsavedChanges: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateSetting: (state, action) => {
      const { key, value } = action.payload;
      state[key] = value;
      state.hasUnsavedChanges = true;
    },
    resetSettings: (state) => {
      // Reset to initial state but keep loading state
      const currentLoading = state.isLoading;
      Object.assign(state, initialState);
      state.isLoading = currentLoading;
      state.hasUnsavedChanges = false;
    },
    clearUnsavedChanges: (state) => {
      state.hasUnsavedChanges = false;
    },
    clearError: (state) => {
      state.error = null;
    },
    initializeSettings: (state, action) => {
      Object.assign(state, action.payload);
      state.hasUnsavedChanges = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch settings
      .addCase(fetchUserSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        Object.assign(state, action.payload);
        state.hasUnsavedChanges = false;
      })
      .addCase(fetchUserSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update settings
      .addCase(updateUserSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        Object.assign(state, action.payload);
        state.hasUnsavedChanges = false;
      })
      .addCase(updateUserSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { updateSetting, resetSettings, clearUnsavedChanges, clearError, initializeSettings } = settingsSlice.actions;
export default settingsSlice.reducer;





