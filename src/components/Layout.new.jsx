import { useState, useEffect } from 'react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import { motion } from 'framer-motion';
import axiosInstance from '../utils/axios';
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
  Avatar,
  useTheme,
  Tooltip,
  Badge,
  Chip,
  Menu,
  MenuItem,
  ListItemButton,
  useMediaQuery,
  Fab,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Inventory,
  ShoppingCart,
  AttachMoney,
  Logout as LogoutIcon,
  Person,
  Settings,
  Notifications,
  Close as CloseIcon,
  Assessment,
} from '@mui/icons-material';
import ThemeToggle from './ThemeToggle';

const drawerWidth = 280;

const Layout = ({ toggleMode, mode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [notificationsAnchor, setNotificationsAnchor] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const user = useSelector((state) => state.auth.user);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleUserMenuOpen = (event) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };

  const handleNotificationsOpen = (event) => {
    setNotificationsAnchor(event.currentTarget);
  };

  const handleNotificationsClose = () => {
    setNotificationsAnchor(null);
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (mobileOpen) {
      setMobileOpen(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    handleUserMenuClose();
  };

  const handleSettingsClick = () => {
    navigate('/settings');
    handleUserMenuClose();
  };

  // Fetch low stock notifications
  const fetchLowStockNotifications = async () => {
    try {
      // Use the dedicated low stock endpoint
      const response = await axiosInstance.get('/products/alerts/low-stock?threshold=5');
      const lowStockData = response.data;

      // Create notifications for low stock products
      const lowStockNotifications = lowStockData.products.map(product => ({
        id: `low-stock-${product._id}`,
        message: `Low stock alert: ${product.name} (${product.stock_quantity} remaining)`,
        type: 'warning',
        time: 'Now',
        productId: product._id,
        action: () => navigate('/products') // Navigate to products page when clicked
      }));

      // Add some sample notifications for demo
      const sampleNotifications = [
        { id: 'sale-1', message: 'New sale recorded', type: 'success', time: '5 min ago' },
        { id: 'report-1', message: 'Monthly report ready', type: 'info', time: '1 hour ago' },
      ];

      setNotifications([...lowStockNotifications, ...sampleNotifications]);
    } catch (error) {
      console.error('Error fetching low stock notifications:', error);
      // Fallback to sample notifications if API fails
      setNotifications([
        { id: 'fallback-1', message: 'Low stock alert: Check products page', type: 'warning', time: '2 min ago' },
        { id: 'fallback-2', message: 'New sale recorded', type: 'success', time: '5 min ago' },
        { id: 'fallback-3', message: 'Monthly report ready', type: 'info', time: '1 hour ago' },
      ]);
    }
  };

  // Fetch notifications on component mount and periodically
  useEffect(() => {
    fetchLowStockNotifications();

    // Refresh notifications every 5 minutes
    const interval = setInterval(fetchLowStockNotifications, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { 
      text: 'Dashboard', 
      icon: <Dashboard />, 
      path: '/',
      description: 'Overview and analytics'
    },
    { 
      text: 'Products', 
      icon: <Inventory />, 
      path: '/products',
      description: 'Manage inventory'
    },
    { 
      text: 'Sales', 
      icon: <ShoppingCart />, 
      path: '/sales',
      description: 'Record and track sales'
    },
    { 
      text: 'Expenses', 
      icon: <AttachMoney />, 
      path: '/expenses',
      description: 'Track business expenses'
    },
    { 
      text: 'Reports', 
      icon: <Assessment />, 
      path: '/reports',
      description: 'Analytics and insights'
    },
  ];

  // notifications are now managed by state and fetched dynamically

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
          p: 3,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at top right, rgba(255,255,255,0.2) 0%, transparent 60%)',
            pointerEvents: 'none',
          },
        }}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: "circOut" }}
        >
          <Avatar
            sx={{
              width: 80,
              height: 80,
              margin: '0 auto 16px',
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              fontSize: '2rem',
              fontWeight: 600,
            }}
          >
            {user?.username?.charAt(0)?.toUpperCase()}
          </Avatar>
        </motion.div>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4, ease: "circOut" }}
        >
          <Typography
            variant="h6"
            align="center"
            sx={{
              fontWeight: 600,
              color: 'white',
              textShadow: '0 2px 4px rgba(0,0,0,0.3)',
              mb: 0.5,
            }}
          >
            {user?.username}
          </Typography>
          <Chip
            label={user?.role?.charAt(0)?.toUpperCase() + user?.role?.slice(1)}
            size="small"
            sx={{
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: 'white',
              fontWeight: 600,
              fontSize: '0.75rem',
            }}
          />
        </motion.div>
      </Box>

      {/* Navigation Menu */}
      <Box sx={{ flexGrow: 1, p: 2 }}>
        <List sx={{ p: 0 }}>
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <motion.div
                key={item.text}
                initial={{ x: -30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 + 0.3, duration: 0.3, ease: "circOut" }}
              >
                <Tooltip title={item.description} placement="right">
                  <ListItem
                    disablePadding
                    sx={{ mb: 1 }}
                  >
                    <ListItemButton
                      onClick={() => handleNavigation(item.path)}
                      sx={{
                        borderRadius: 3,
                        background: isActive 
                          ? (mode === 'dark' 
                              ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
                              : 'rgba(255, 255, 255, 0.25)')
                          : 'transparent',
                        backdropFilter: isActive 
                          ? 'blur(10px)'
                          : 'none',
                        border: isActive 
                          ? (mode === 'dark' 
                              ? '1px solid rgba(99, 102, 241, 0.3)'
                              : '1px solid rgba(255, 255, 255, 0.18)')
                          : 'none',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          background: mode === 'dark'
                            ? 'rgba(99, 102, 241, 0.2)'
                            : 'rgba(255, 255, 255, 0.25)',
                          backdropFilter: 'blur(10px)',
                          border: mode === 'dark'
                            ? '1px solid rgba(99, 102, 241, 0.3)'
                            : '1px solid rgba(255, 255, 255, 0.18)',
                          transform: 'translateX(8px)',
                        },
                        '& .MuiListItemIcon-root': {
                          color: isActive 
                            ? 'white' 
                            : (mode === 'dark' ? '#e2e8f0' : theme.palette.text.primary),
                          transition: 'color 0.3s ease',
                        },
                        '& .MuiListItemText-primary': {
                          color: isActive 
                            ? 'white' 
                            : (mode === 'dark' ? '#e2e8f0' : theme.palette.text.primary),
                        },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText 
                        primary={item.text}
                        primaryTypographyProps={{
                          fontWeight: isActive ? 600 : 500,
                          fontSize: '0.95rem',
                          color: isActive ? 'white' : theme.palette.text.primary,
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                </Tooltip>
              </motion.div>
            );
          })}
        </List>
      </Box>

      {/* Footer */}
      <Box sx={{ p: 2 }}>
        <Divider sx={{ mb: 2, opacity: 0.3 }} />
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.3, ease: "circOut" }}
        >
          <ListItemButton
            onClick={handleUserMenuOpen}
            sx={{
              borderRadius: 3,
              color: theme.palette.text.secondary,
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                background: 'rgba(255, 255, 255, 0.25)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: theme.palette.primary.main,
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <Person />
            </ListItemIcon>
            <ListItemText
              primary="Profile"
              primaryTypographyProps={{
                fontSize: '0.9rem',
              }}
            />
          </ListItemButton>
        </motion.div>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <CssBaseline />
      
      {/* App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          background: 'rgba(255, 255, 255, 0.25)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          zIndex: theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Sales Management
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Header Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <ThemeToggle mode={mode} toggleMode={toggleMode} />
              
              {/* Notifications */}
              <Tooltip title="Notifications">
                <IconButton
                  onClick={handleNotificationsOpen}
                  sx={{
                    background: mode === 'dark' 
                      ? 'rgba(255, 255, 255, 0.25)' 
                      : 'rgba(99, 102, 241, 0.1)',
                    backdropFilter: 'blur(10px)',
                    border: `1px solid ${mode === 'dark' 
                      ? 'rgba(255, 255, 255, 0.18)' 
                      : 'rgba(99, 102, 241, 0.2)'}`,
                    color: mode === 'dark' ? 'white' : theme.palette.primary.main,
                    '&:hover': {
                      background: mode === 'dark' 
                        ? 'rgba(255, 255, 255, 0.35)' 
                        : 'rgba(99, 102, 241, 0.2)',
                    },
                  }}
                >
                  <Badge badgeContent={notifications.length} color="error">
                    <Notifications />
                  </Badge>
                </IconButton>
              </Tooltip>

              {/* User Avatar */}
              <Tooltip title="User menu">
                <IconButton onClick={handleUserMenuOpen}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      background: mode === 'dark' 
                        ? 'rgba(255, 255, 255, 0.25)' 
                        : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      backdropFilter: 'blur(10px)',
                      border: `1px solid ${mode === 'dark' 
                        ? 'rgba(255, 255, 255, 0.18)' 
                        : 'rgba(99, 102, 241, 0.2)'}`,
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: 'white',
                    }}
                  >
                    {user?.username?.charAt(0)?.toUpperCase()}
                  </Avatar>
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          background: mode === 'dark'
            ? `linear-gradient(135deg, #1a202c 0%, #2d3748 100%)`
            : `linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)`,
          pt: 8,
          px: 3,
        }}
      >
        <Outlet />
      </Box>

      {/* User Menu */}
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={handleUserMenuClose}
        PaperProps={{
          sx: {
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            borderRadius: 3,
            mt: 1,
          },
        }}
      >
        <MenuItem onClick={handleUserMenuClose}>
          <ListItemIcon>
            <Person fontSize="small" />
          </ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem onClick={handleSettingsClick}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      {/* Notifications Menu */}
      <Menu
        anchorEl={notificationsAnchor}
        open={Boolean(notificationsAnchor)}
        onClose={handleNotificationsClose}
        PaperProps={{
          sx: {
            background: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            borderRadius: 3,
            mt: 1,
            minWidth: 300,
          },
        }}
      >
        {notifications.map((notification) => (
          <MenuItem
            key={notification.id}
            onClick={() => {
              if (notification.action) {
                notification.action();
              }
              handleNotificationsClose();
            }}
            sx={{
              '&:hover': {
                backgroundColor: notification.type === 'warning'
                  ? 'rgba(255, 152, 0, 0.1)'
                  : 'rgba(0, 0, 0, 0.04)'
              }
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: notification.type === 'warning' ? 'warning.main' : 'text.primary'
                }}
              >
                {notification.message}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {notification.time}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>

      {/* Mobile FAB for navigation */}
      {isMobile && (
        <Fab
          color="primary"
          aria-label="menu"
          onClick={handleDrawerToggle}
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
            '&:hover': {
              background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
            },
          }}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </Fab>
      )}
    </Box>
  );
};

export default Layout;














