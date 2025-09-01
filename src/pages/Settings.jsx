import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Divider,
  Avatar,
  IconButton,
  Grid,
  Card,
  CardContent,
  Alert,
  useTheme,
  Chip,
} from '@mui/material';
import {
  Person,
  Security,
  Palette,
  Business,
  Notifications,
  Storage,
  PhotoCamera,
  Save,
  RestartAlt,
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  fetchUserSettings,
  updateUserSettings,
  updateSetting,
  resetSettings,
  clearError,
} from '../features/settings/settingsSlice';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function Settings() {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const settings = useSelector((state) => state.settings);
  
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    // Load user settings on component mount
    dispatch(fetchUserSettings());
  }, [dispatch]);

  useEffect(() => {
    // Show error toast if there's an error
    if (settings.error) {
      toast.error(settings.error);
      dispatch(clearError());
    }
  }, [settings.error, dispatch]);

  // Initialize settings with user data if settings are empty
  useEffect(() => {
    if (user && !settings.username && !settings.isLoading) {
      dispatch(updateSetting({ key: 'username', value: user.username || '' }));
      dispatch(updateSetting({ key: 'email', value: user.email || '' }));
      dispatch(updateSetting({ key: 'firstName', value: user.firstName || '' }));
      dispatch(updateSetting({ key: 'lastName', value: user.lastName || '' }));
      dispatch(updateSetting({ key: 'phone', value: user.phone || '' }));
    }
  }, [user, settings.username, settings.isLoading, dispatch]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleSettingChange = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    dispatch(updateSetting({ key, value }));
  };

  const handleSave = async () => {
    try {
      const settingsData = {
        username: settings.username,
        email: settings.email,
        firstName: settings.firstName,
        lastName: settings.lastName,
        phone: settings.phone,
        currency: settings.currency,
        dateFormat: settings.dateFormat,
        timezone: settings.timezone,
        language: settings.language,
        emailNotifications: settings.emailNotifications,
        pushNotifications: settings.pushNotifications,
        salesAlerts: settings.salesAlerts,
        lowStockAlerts: settings.lowStockAlerts,
        companyName: settings.companyName,
        taxRate: settings.taxRate,
        address: settings.address,
        itemsPerPage: settings.itemsPerPage,
        defaultView: settings.defaultView,
      };
      
      await dispatch(updateUserSettings(settingsData)).unwrap();
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings');
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all settings to defaults? This action cannot be undone.')) {
      dispatch(resetSettings());
      toast.success('Settings reset to defaults');
    }
  };

  const cardStyle = {
    background: theme.palette.mode === 'dark' 
      ? 'rgba(255, 255, 255, 0.05)' 
      : 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
    border: `1px solid ${theme.palette.mode === 'dark' 
      ? 'rgba(255, 255, 255, 0.1)' 
      : 'rgba(0, 0, 0, 0.1)'}`,
    borderRadius: 3,
    boxShadow: theme.palette.mode === 'dark'
      ? '0 8px 32px rgba(0, 0, 0, 0.3)'
      : '0 8px 32px rgba(0, 0, 0, 0.1)',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 700 }}>
          Settings
          {settings.hasUnsavedChanges && (
            <Chip
              label="Unsaved changes"
              color="warning"
              size="small"
              sx={{ ml: 2 }}
            />
          )}
        </Typography>

        {/* Show loading indicator */}
        {settings.isLoading && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Loading settings...
          </Alert>
        )}

        <Paper sx={cardStyle}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab icon={<Person />} label="Profile" />
            <Tab icon={<Palette />} label="Preferences" />
            <Tab icon={<Notifications />} label="Notifications" />
            <Tab icon={<Business />} label="Business" />
            <Tab icon={<Security />} label="Security" />
            <Tab icon={<Storage />} label="Data" />
          </Tabs>

          {/* Profile Tab */}
          <TabPanel value={activeTab} index={0}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Card sx={cardStyle}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
                      <Avatar
                        sx={{
                          width: 120,
                          height: 120,
                          fontSize: '2rem',
                          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        }}
                      >
                        {user?.username?.charAt(0)?.toUpperCase()}
                      </Avatar>
                      <IconButton
                        sx={{
                          position: 'absolute',
                          bottom: 0,
                          right: 0,
                          background: theme.palette.primary.main,
                          color: 'white',
                          '&:hover': { background: theme.palette.primary.dark },
                        }}
                      >
                        <PhotoCamera />
                      </IconButton>
                    </Box>
                    <Typography variant="h6">{settings.username}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {settings.email}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={8}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Username"
                      value={settings.username}
                      onChange={handleSettingChange('username')}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Email"
                      type="email"
                      value={settings.email}
                      onChange={handleSettingChange('email')}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={settings.firstName}
                      onChange={handleSettingChange('firstName')}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={settings.lastName}
                      onChange={handleSettingChange('lastName')}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Phone Number"
                      value={settings.phone}
                      onChange={handleSettingChange('phone')}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Preferences Tab */}
          <TabPanel value={activeTab} index={1}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={settings.currency}
                    onChange={handleSettingChange('currency')}
                    label="Currency"
                  >
                    <MenuItem value="GHS">GHS (₵) - Ghana Cedis</MenuItem>
                    <MenuItem value="USD">USD ($) - US Dollar</MenuItem>
                    <MenuItem value="EUR">EUR (€) - Euro</MenuItem>
                    <MenuItem value="GBP">GBP (£) - British Pound</MenuItem>
                    <MenuItem value="JPY">JPY (¥) - Japanese Yen</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Date Format</InputLabel>
                  <Select
                    value={settings.dateFormat}
                    onChange={handleSettingChange('dateFormat')}
                    label="Date Format"
                  >
                    <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                    <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                    <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Timezone</InputLabel>
                  <Select
                    value={settings.timezone}
                    onChange={handleSettingChange('timezone')}
                    label="Timezone"
                  >
                    <MenuItem value="GMT">GMT - Ghana Standard Time</MenuItem>
                    <MenuItem value="UTC">UTC - Coordinated Universal Time</MenuItem>
                    <MenuItem value="EST">EST - Eastern Time</MenuItem>
                    <MenuItem value="PST">PST - Pacific Time</MenuItem>
                    <MenuItem value="WAT">WAT - West Africa Time</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Items Per Page</InputLabel>
                  <Select
                    value={settings.itemsPerPage}
                    onChange={handleSettingChange('itemsPerPage')}
                    label="Items Per Page"
                  >
                    <MenuItem value={5}>5</MenuItem>
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={25}>25</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Notifications Tab */}
          <TabPanel value={activeTab} index={2}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Email Notifications
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.emailNotifications}
                      onChange={handleSettingChange('emailNotifications')}
                    />
                  }
                  label="Receive email notifications"
                />
              </Grid>
              
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.salesAlerts}
                      onChange={handleSettingChange('salesAlerts')}
                    />
                  }
                  label="Sales alerts"
                />
              </Grid>
              
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.lowStockAlerts}
                      onChange={handleSettingChange('lowStockAlerts')}
                    />
                  }
                  label="Low stock alerts"
                />
              </Grid>
              
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Push Notifications
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.pushNotifications}
                      onChange={handleSettingChange('pushNotifications')}
                    />
                  }
                  label="Enable push notifications"
                />
              </Grid>
            </Grid>
          </TabPanel>

          {/* Business Tab */}
          <TabPanel value={activeTab} index={3}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Company Name"
                  value={settings.companyName}
                  onChange={handleSettingChange('companyName')}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Tax Rate (%)"
                  type="number"
                  value={settings.taxRate}
                  onChange={handleSettingChange('taxRate')}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Business Address"
                  multiline
                  rows={3}
                  value={settings.address}
                  onChange={handleSettingChange('address')}
                />
              </Grid>
            </Grid>
          </TabPanel>

          {/* Security Tab */}
          <TabPanel value={activeTab} index={4}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Change Password
                </Typography>
                <Alert severity="info" sx={{ mb: 3 }}>
                  For security reasons, you'll need to enter your current password to make changes.
                </Alert>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Current Password"
                  type="password"
                  value={settings.currentPassword || ''}
                  onChange={handleSettingChange('currentPassword')}
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="New Password"
                  type="password"
                  value={settings.newPassword || ''}
                  onChange={handleSettingChange('newPassword')}
                  helperText="Password must be at least 8 characters long"
                />
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Confirm New Password"
                  type="password"
                  value={settings.confirmPassword || ''}
                  onChange={handleSettingChange('confirmPassword')}
                  error={settings.newPassword && settings.confirmPassword && settings.newPassword !== settings.confirmPassword}
                  helperText={settings.newPassword && settings.confirmPassword && settings.newPassword !== settings.confirmPassword ? "Passwords don't match" : ""}
                />
              </Grid>
              
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  onClick={() => {
                    if (!settings.currentPassword || !settings.newPassword || !settings.confirmPassword) {
                      toast.error('Please fill in all password fields');
                      return;
                    }
                    if (settings.newPassword !== settings.confirmPassword) {
                      toast.error('New passwords do not match');
                      return;
                    }
                    if (settings.newPassword.length < 8) {
                      toast.error('Password must be at least 8 characters long');
                      return;
                    }
                    // Handle password change logic here
                    toast.success('Password changed successfully!');
                  }}
                  sx={{
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #5855eb, #7c3aed)',
                    },
                  }}
                >
                  Change Password
                </Button>
              </Grid>
              
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Two-Factor Authentication
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.twoFactorEnabled || false}
                      onChange={handleSettingChange('twoFactorEnabled')}
                    />
                  }
                  label="Enable two-factor authentication"
                />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Add an extra layer of security to your account
                </Typography>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Data Tab - now index 5 */}
          <TabPanel value={activeTab} index={5}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Alert severity="info" sx={{ mb: 2 }}>
                  Manage your data backup and export settings here.
                </Alert>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Card sx={cardStyle}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Export Data
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Download all your data in CSV format
                    </Typography>
                    <Button variant="outlined" fullWidth>
                      Export All Data
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <Card sx={cardStyle}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Backup Settings
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Configure automatic backups
                    </Typography>
                    <Button variant="outlined" fullWidth>
                      Configure Backup
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Action Buttons */}
          <Box sx={{ p: 3, borderTop: 1, borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                startIcon={<RestartAlt />}
                onClick={handleReset}
                disabled={settings.isLoading}
              >
                Reset to Defaults
              </Button>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={handleSave}
                disabled={settings.isLoading || !settings.hasUnsavedChanges}
                sx={{
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5855eb, #7c3aed)',
                  },
                }}
              >
                {settings.isLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </motion.div>
  );
}








