import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { register } from '../features/auth/authSlice';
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
import { PersonAddOutlined } from '@mui/icons-material';

// Re-using styles from Login.jsx for consistency (ideally these would be in a shared file)
const baseBg = '#f0f2f5';
const shadowColorDark = 'rgba(174, 174, 192, 0.4)';
const shadowColorLight = 'rgba(255, 255, 255, 0.9)';
const primaryAccent = '#764ba2'; // Matching Layout's primary
const secondaryAccent = '#667eea'; // Matching Layout's secondary for button gradient

const neumorphicFormContainerStyle = (theme) => ({
  width: '100%',
  maxWidth: '480px', // Slightly wider for more fields
  p: { xs: 3, sm: 4 },
  borderRadius: '25px',
  background: `linear-gradient(145deg, #e6e9ef, ${baseBg})`,
  boxShadow: `10px 10px 20px ${shadowColorDark}, -10px -10px 20px ${shadowColorLight}`,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
});

const neumorphicInputStyle = (theme) => ({
  margin: theme.spacing(1.2, 0), // Slightly less margin than login
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    background: baseBg, 
    boxShadow: `inset 4px 4px 8px rgba(174, 174, 192, 0.25), inset -4px -4px 8px rgba(255, 255, 255, 0.8)`,
    '& fieldset': {
      border: 'none',
    },
    '&:hover': {
      boxShadow: `inset 5px 5px 10px rgba(174, 174, 192, 0.3), inset -5px -5px 10px rgba(255, 255, 255, 0.9)`,
    },
    '&.Mui-focused': {
      background: '#e9ecf0',
      boxShadow: `inset 5px 5px 10px rgba(174, 174, 192, 0.35), inset -5px -5px 10px rgba(255, 255, 255, 1), 0 0 0 2px ${primaryAccent}40`,
    },
    '& input': {
      padding: theme.spacing(1.8, 1.5),
    }
  },
  '& .MuiInputLabel-outlined': {
    color: theme.palette.text.secondary,
    transform: 'translate(14px, 15px) scale(1)',
    '&.MuiInputLabel-shrink': {
        transform: 'translate(14px, -9px) scale(0.75)',
        background: baseBg,
        padding: '0 4px',
    }
  },
});

const neumorphicButtonStyle = (theme) => ({
  mt: 3,
  mb: 2,
  py: 1.5,
  borderRadius: '12px',
  textTransform: 'none',
  fontSize: '1.1rem',
  fontWeight: 'bold',
  background: `linear-gradient(135deg, ${secondaryAccent}, ${primaryAccent})`, // Reversed gradient for Register
  color: '#fff',
  boxShadow: `5px 5px 12px ${shadowColorDark}, -5px -5px 12px ${shadowColorLight}`,
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    background: `linear-gradient(135deg, ${primaryAccent}, ${secondaryAccent})`,
    transform: 'translateY(-2px)',
    boxShadow: `7px 7px 15px ${shadowColorDark}, -7px -7px 15px ${shadowColorLight}`,
  },
  '&:active': {
    transform: 'translateY(1px) scale(0.98)',
    boxShadow: `inset 4px 4px 8px rgba(0,0,0,0.2), inset -4px -4px 8px rgba(255,255,255,0.1)`,
  },
  '&.Mui-disabled': {
    background: theme.palette.action.disabledBackground,
    boxShadow: 'none',
    color: theme.palette.action.disabled,
  }
});

export default function Register() {
  const [userData, setUserData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error: authError } = useSelector((state) => state.auth);
  const [passwordError, setPasswordError] = useState(''); // Local password match error
  const toast = useToast();
  const theme = useTheme();

  const handleChange = (e) => {
    setUserData({
      ...userData,
      [e.target.name]: e.target.value,
    });
    if (e.target.name === 'confirmPassword' || e.target.name === 'password') {
      setPasswordError(''); // Clear local password error on change
    }
  };  

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (userData.password !== userData.confirmPassword) {
      setPasswordError('Passwords do not match. Please re-enter.');
      toast.error('Passwords do not match.');
      return;
    }
    if (userData.password.length < 6) { // Example basic validation
        setPasswordError('Password must be at least 6 characters long.');
        toast.error('Password must be at least 6 characters long.');
        return;
    }
    setPasswordError(''); // Clear any previous error

    try {
      const { confirmPassword, ...registerData } = userData;
      const result = await dispatch(register(registerData)).unwrap();
      if (result.token && result.user) {
        toast.success('Registration successful! Welcome!');
        navigate('/');
      }
    } catch (rejectedValueOrSerializedError) {
      const errorMessage = rejectedValueOrSerializedError?.error || 'Registration failed. Please try again.';
      toast.error(errorMessage);
      // Removed setFieldError as it's not defined; relying on authError from Redux.
    }
  };

  return (
    <Container 
      component="main" 
      maxWidth={false}
      sx={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: baseBg,
        p: 2,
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
            bgcolor: secondaryAccent, // Different color for Register avatar
            width: 60, 
            height: 60,
            boxShadow: `4px 4px 10px ${shadowColorDark}, -2px -2px 8px ${shadowColorLight}`
        }}>
          <PersonAddOutlined sx={{fontSize: '2rem'}} />
        </Avatar>
        <Typography component="h1" variant="h5" sx={{mb: 2, fontWeight: 'bold', color: theme.palette.text.primary}}>
          Sign up
        </Typography>        
        <Box 
          component="form" 
          onSubmit={handleSubmit} 
          sx={{ 
            width: '100%',
            mt: 1,
          }}
          noValidate
        >
          {(authError || passwordError) && ( // Display Redux or local error
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{duration: 0.3}}
            >
              <Alert severity="error" sx={{ mb: 2, borderRadius: '8px' }}>
                {passwordError || (typeof authError === 'string' ? authError : authError.message || JSON.stringify(authError))}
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
            value={userData.username}
            onChange={handleChange}
            sx={neumorphicInputStyle(theme)}
          />
          <TextField
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="new-password"
            value={userData.password}
            onChange={handleChange}
            sx={neumorphicInputStyle(theme)}
            error={Boolean(passwordError.includes("Password must be"))} // Highlight if password length error
            helperText={passwordError.includes("Password must be") ? passwordError : ""}
          />
          <TextField
            fullWidth
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            id="confirmPassword"
            autoComplete="new-password"
            value={userData.confirmPassword}
            onChange={handleChange}
            sx={neumorphicInputStyle(theme)}
            error={Boolean(passwordError.includes("Passwords do not match"))} // Highlight if passwords don't match
            helperText={passwordError.includes("Passwords do not match") ? passwordError : ""}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={neumorphicButtonStyle(theme)}
            disabled={isLoading}
          >
            {isLoading ? <CircularProgress size={26} color="inherit" /> : 'Sign Up'}
          </Button>
          <Box sx={{ textAlign: 'center', mt: 2.5 }}>
            <Link 
                component={RouterLink} 
                to="/login" 
                variant="body2"
                sx={{
                    color: theme.palette.text.secondary,
                    fontWeight: 500,
                    transition: 'color 0.2s',
                    '&:hover': { color: primaryAccent}
                }}
            >
              {"Already have an account? Sign in"}
            </Link>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}