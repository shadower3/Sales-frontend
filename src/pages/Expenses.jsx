import { useEffect } from 'react';
import { Box, Typography, Button, useTheme, CircularProgress, Paper } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { fetchExpenses } from '../features/expenses/expenseSlice';
import ExpenseForm from '../components/expenses/ExpenseForm';
import ExpenseList from '../components/expenses/ExpenseList';
import ExpenseStats from '../components/expenses/ExpenseStats';
import { motion } from 'framer-motion';
import { ErrorOutline } from '@mui/icons-material';

// Consistent Neomorphic values
const baseBg = '#f0f2f5';
const shadowColorDark = 'rgba(174, 174, 192, 0.4)';
const shadowColorLight = 'rgba(255, 255, 255, 0.9)';

const neumorphicContainerStyle = (theme) => ({
  p: { xs: 2, sm: 3 },
  borderRadius: '20px',
  background: theme.palette.mode === 'dark' 
    ? `linear-gradient(145deg, #2d3748, #1a202c)`
    : `linear-gradient(145deg, #e6e9ef, ${baseBg})`,
  boxShadow: theme.palette.mode === 'dark'
    ? `8px 8px 16px rgba(0, 0, 0, 0.4), -8px -8px 16px rgba(45, 55, 72, 0.1)`
    : `8px 8px 16px ${shadowColorDark}, -8px -8px 16px ${shadowColorLight}`,
  mb: 3,
});

const neumorphicButtonStyle = (theme) => ({
  borderRadius: '12px',
  textTransform: 'none',
  fontWeight: 'bold',
  padding: theme.spacing(1.2, 3),
  background: theme.palette.primary.main, // Or a gradient
  color: theme.palette.primary.contrastText,
  boxShadow: `4px 4px 8px ${shadowColorDark}, -4px -4px 8px ${shadowColorLight}`,
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    background: theme.palette.primary.dark,
    transform: 'translateY(-2px)',
    boxShadow: `6px 6px 12px ${shadowColorDark}, -6px -6px 12px ${shadowColorLight}`,
  },
  '&:active': {
    transform: 'translateY(1px)',
    boxShadow: `inset 3px 3px 6px ${shadowColorDark}, inset -3px -3px 6px ${shadowColorLight}`,
  },
});


export default function Expenses() {
  const dispatch = useDispatch();
  const theme = useTheme();
  const { expenses, expenseCategories, status, error } = useSelector((state) => state.expenses);
  const selectedExpense = useSelector((state) => state.expenses.selectedExpense);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchExpenses());
    }
  }, [dispatch, status]);

  if (status === 'loading' && expenses.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={50} />
      </Box>
    );
  }

  if (error) {
    return (
      <Paper sx={{...neumorphicContainerStyle(theme), textAlign: 'center', p: 4}}>
        <ErrorOutline sx={{ fontSize: 60, color: theme.palette.error.main, mb: 2 }}/>
        <Typography variant="h6" color="error.dark" gutterBottom>
          Oops! Something went wrong.
        </Typography>
        <Typography color="text.secondary" sx={{mb: 3}}>
          Error: {typeof error === 'string' ? error : JSON.stringify(error)}
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => dispatch(fetchExpenses())}
          sx={neumorphicButtonStyle(theme)}
        >
          Retry Loading Expenses
        </Button>
      </Paper>
    );
  }

  const sectionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.15,
        duration: 0.5,
        ease: "easeOut",
      },
    }),
  };

  return (
    <Box width="100%">
      <motion.div initial="hidden" animate="visible" custom={0} variants={sectionVariants}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.text.primary, mb: 3 }}>
          Expense Management
        </Typography>
      </motion.div>

      <motion.div initial="hidden" animate="visible" custom={1} variants={sectionVariants}>
        <Box sx={neumorphicContainerStyle(theme)}>
            <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.text.secondary, mb: 2 }}>
            Expense Overview
            </Typography>
          <ExpenseStats expenses={expenses} />
        </Box>
      </motion.div>
      
      <motion.div initial="hidden" animate="visible" custom={2} variants={sectionVariants}>
        <Box sx={neumorphicContainerStyle(theme)}>
          <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.text.secondary, mb: 2 }}>
            {selectedExpense ? 'Edit Expense' : 'Add New Expense'}
          </Typography>
          <ExpenseForm />
        </Box>
      </motion.div>
      
      <motion.div initial="hidden" animate="visible" custom={3} variants={sectionVariants}>
         <Box sx={neumorphicContainerStyle(theme)}>
            <Typography variant="h5" sx={{ fontWeight: 600, color: theme.palette.text.secondary, mb: 2 }}>
            Expense History
            </Typography>
            <ExpenseList 
            expenses={expenses} 
            categories={expenseCategories}
            />
        </Box>
      </motion.div>
    </Box>
  );
}
