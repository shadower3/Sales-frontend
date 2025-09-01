import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { login } from '../features/auth/authSlice';
import { useToast } from '../hooks/useToast';
import {
  Container,
  Box,
  Avatar,
  Typography,
  TextField,
  Button,
  Link,
  Alert,
  useTheme,
  CircularProgress,
} from '@mui/material';
import { LockOutlined } from '@mui/icons-material';

// Consistent Neomorphic values
const baseBg = '#f0f2f5'; // Defined in Layout, ensure consistency
const shadowColorDark = 'rgba(174, 174, 192, 0.4)';
const shadowColorLight = 'rgba(255, 255, 255, 0.9)';
const primaryAccent = '#764ba2'; // Matching Layout's primary

const neumorphicFormContainerStyle = (theme) => ({
  width: '100%',
  maxWidth: '450px',
  p: { xs: 3, sm: 4 },
  borderRadius: '25px',
  background: theme.palette.mode === 'dark'
    ? `linear-gradient(145deg, #2d3748, #1a202c)`
    : `linear-gradient(145deg, #e6e9ef, ${baseBg})`,
  boxShadow: theme.palette.mode === 'dark'
    ? `10px 10px 20px rgba(0, 0, 0, 0.4), -10px -10px 20px rgba(45, 55, 72, 0.1)`
    : `10px 10px 20px ${shadowColorDark}, -10px -10px 20px ${shadowColorLight}`,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
});

const neumorphicInputStyle = (theme) => ({
  margin: theme.spacing(1.5, 0),
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    background: theme.palette.mode === 'dark' ? '#2d3748' : baseBg,
    boxShadow: theme.palette.mode === 'dark'
      ? `inset 4px 4px 8px rgba(0, 0, 0, 0.4), inset -4px -4px 8px rgba(45, 55, 72, 0.1)`
      : `inset 4px 4px 8px rgba(174, 174, 192, 0.25), inset -4px -4px 8px rgba(255, 255, 255, 0.8)`,
    '& fieldset': {
      border: 'none',
    },
    '&:hover': {
      boxShadow: theme.palette.mode === 'dark'
        ? `inset 5px 5px 10px rgba(0, 0, 0, 0.5), inset -5px -5px 10px rgba(45, 55, 72, 0.15)`
        : `inset 5px 5px 10px rgba(174, 174, 192, 0.3), inset -5px -5px 10px rgba(255, 255, 255, 0.9)`,
    },
    '&.Mui-focused': {
      background: theme.palette.mode === 'dark' ? '#374151' : '#e9ecf0',
      boxShadow: theme.palette.mode === 'dark'
        ? `inset 5px 5px 10px rgba(0, 0, 0, 0.6), inset -5px -5px 10px rgba(45, 55, 72, 0.2), 0 0 0 2px ${primaryAccent}40`
        : `inset 5px 5px 10px rgba(174, 174, 192, 0.35), inset -5px -5px 10px rgba(255, 255, 255, 1), 0 0 0 2px ${primaryAccent}40`,
    },
    '& input': {
      padding: theme.spacing(1.8, 1.5),
      color: theme.palette.text.primary,
    }
  },
  '& .MuiInputLabel-outlined': {
    color: theme.palette.text.secondary,
    '&.MuiInputLabel-shrink': {
      background: theme.palette.mode === 'dark' ? '#2d3748' : baseBg,
      padding: '0 4px',
      color: theme.palette.text.primary,
    }
  },
  '& .MuiInputBase-input': {
    color: theme.palette.text.primary,
  },
  '&.Mui-disabled': {
    background: theme.palette.action.disabledBackground,
    boxShadow: 'none',
    color: theme.palette.action.disabled,
  }
});

const neumorphicButtonStyle = (theme) => ({
  mt: 3,
  mb: 2,
  py: 1.5,
  borderRadius: '12px',
  textTransform: 'none',
  fontSize: '1.1rem',
  fontWeight: 'bold',
  background: `linear-gradient(135deg, ${primaryAccent}, #667eea)`,
  color: '#fff',
  boxShadow: `5px 5px 12px ${shadowColorDark}, -5px -5px 12px ${shadowColorLight}`,
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    background: `linear-gradient(135deg, #667eea, ${primaryAccent})`, // Swap gradient on hover
    transform: 'translateY(-2px)',
    boxShadow: `7px 7px 15px ${shadowColorDark}, -7px -7px 15px ${shadowColorLight}`,
  },
  '&:active': {
    transform: 'translateY(1px) scale(0.98)',
    boxShadow: `inset 4px 4px 8px rgba(0,0,0,0.2), inset -4px -4px 8px rgba(255,255,255,0.1)`, // Pressed for gradient
  },
  '&.Mui-disabled': {
    background: theme.palette.action.disabledBackground,
    boxShadow: 'none',
    color: theme.palette.action.disabled,
  }
});

export default function Login() {
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error: authError } = useSelector((state) => state.auth); // Renamed error to authError
  const toast = useToast();
  const theme = useTheme();

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
  };  
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!credentials.username || !credentials.password) {
        toast.error("Username and password are required.");
        return;
    }
    try {
      const result = await dispatch(login(credentials)).unwrap();
      if (result.token && result.user) {
        toast.success('Successfully logged in!');
        navigate('/');
      }
    } catch (rejectedValueOrSerializedError) {
      // unwrap() throws the payload of the rejected action
      const errorMessage = rejectedValueOrSerializedError?.error || 'Login failed. Please check your credentials.';
      toast.error(errorMessage);
    }
  };

  return (
    <Box
      sx={{
        width: '100vw',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: theme.palette.mode === 'dark' 
          ? 'linear-gradient(135deg, #1a202c 0%, #2d3748 100%)'
          : 'linear-gradient(135deg, #f0f2f5 0%, #e2e8f0 100%)',
        py: 4,
        margin: 0,
        padding: 0,
      }}
    >
      <Box
        component={motion.div}
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "circOut" }}
        sx={neumorphicFormContainerStyle(theme)}
      >
        <Avatar sx={{ 
            m: 1, 
            bgcolor: primaryAccent, 
            width: 60, 
            height: 60,
            boxShadow: `4px 4px 10px ${shadowColorDark}, -2px -2px 8px ${shadowColorLight}`
        }}>
          <LockOutlined sx={{fontSize: '2rem'}} />
        </Avatar>
        <Typography 
          component="h1" 
          variant="h4" 
          sx={{ 
            mt: 2, 
            mb: 3, 
            fontWeight: 'bold',
            color: theme.palette.text.primary,
            textAlign: 'center'
          }}
        >
          Sign In
        </Typography>
        <Box 
          component="form" 
          onSubmit={handleSubmit} 
          sx={{ 
            width: '100%', // Form takes full width of its container
            mt: 1,
          }}
          noValidate
        >
          {authError && ( // Display Redux store error if present
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{duration: 0.3}}
            >
              <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
                {typeof authError === 'string' ? authError : authError.message || JSON.stringify(authError)}
              </Alert>
            </motion.div>
          )}
          <TextField
            fullWidth
            id="username"
            label="Username"
            name="username"
            autoComplete="username"
            autoFocus
            value={credentials.username}
            onChange={handleChange}
            sx={neumorphicInputStyle(theme)}
            InputProps={{
              sx: {
                color: theme.palette.text.primary,
              }
            }}
            InputLabelProps={{
              sx: {
                color: theme.palette.text.secondary,
              }
            }}
          />
          <TextField
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            value={credentials.password}
            onChange={handleChange}
            sx={neumorphicInputStyle(theme)}
            InputProps={{
              sx: {
                color: theme.palette.text.primary,
              }
            }}
            InputLabelProps={{
              sx: {
                color: theme.palette.text.secondary,
              }
            }}
          />
          <motion.div
            whileHover={{ scale: 1.01 }} // Subtle hover for button container
            whileTap={{ scale: 0.99 }}
          >
            <Button
              type="submit"
              fullWidth
              variant="contained" // MUI variant, but styling is custom
              sx={neumorphicButtonStyle(theme)}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size={26} color="inherit" /> : 'Sign In'}
            </Button>
          </motion.div>
          <Box sx={{ textAlign: 'center', mt: 2.5 }}>
            <Link 
              component={RouterLink} 
              to="/register" 
              variant="body2"
              sx={{ 
                color: theme.palette.primary.main,
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                }
              }}
            >
              Don't have an account? Sign Up
            </Link>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}













