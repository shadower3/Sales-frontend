import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Grid,
  useTheme,
} from '@mui/material';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { addExpense, updateExpense, clearSelectedExpense } from '../../features/expenses/expenseSlice';
import { useToast } from '../../hooks/useToast';

// Consistent Neomorphic values
const baseBg = '#f0f2f5';
const shadowColorDark = 'rgba(174, 174, 192, 0.4)';
const shadowColorLight = 'rgba(255, 255, 255, 0.9)';
const primaryAccent = '#764ba2';
const secondaryAccent = '#667eea';

const neumorphicStyles = (theme) => ({
  formContainer: {
    p: 3,
    borderRadius: '20px',
    background: theme.palette.mode === 'dark' 
      ? `linear-gradient(145deg, #2d3748, #1a202c)`
      : `linear-gradient(145deg, #e6e9ef, ${baseBg})`,
    boxShadow: theme.palette.mode === 'dark'
      ? `8px 8px 16px rgba(0, 0, 0, 0.4), -8px -8px 16px rgba(45, 55, 72, 0.1)`
      : `8px 8px 16px ${shadowColorDark}, -8px -8px 16px ${shadowColorLight}`,
    mb: 3,
  },
  textField: {
    '& .MuiOutlinedInput-root': {
      backgroundColor: theme.palette.mode === 'dark' 
        ? 'rgba(45, 55, 72, 0.8)' 
        : '#ffffff',
      '& fieldset': {
        borderColor: theme.palette.mode === 'dark' 
          ? 'rgba(255, 255, 255, 0.2)' 
          : 'rgba(0, 0, 0, 0.23)',
      },
    },
  },
  actionButton: {
    borderRadius: '10px',
    textTransform: 'none',
    fontWeight: 'bold',
    padding: theme.spacing(1.2, 2.5),
    background: `linear-gradient(135deg, ${primaryAccent}, ${secondaryAccent})`,
    color: '#fff',
    boxShadow: `3px 3px 8px ${shadowColorDark}, -3px -3px 8px ${shadowColorLight}`,
    transition: 'all 0.2s cubic-bezier(.25,.8,.25,1)',
    '&:hover': {
      background: `linear-gradient(135deg, ${secondaryAccent}, ${primaryAccent})`,
      transform: 'translateY(-1px) scale(1.01)',
      boxShadow: `4px 4px 10px ${shadowColorDark}, -4px -4px 10px ${shadowColorLight}`,
    },
    '&:active': {
      transform: 'translateY(0px) scale(0.99)',
      boxShadow: `inset 2px 2px 5px rgba(0,0,0,0.2), inset -2px -2px 5px rgba(255,255,255,0.1)`,
    },
    '&.Mui-disabled': {
      background: theme.palette.action.disabledBackground,
      boxShadow: 'none',
    }
  },
  cancelButton: {
    borderRadius: '10px',
    textTransform: 'none',
    fontWeight: 600,
    padding: theme.spacing(1.2, 2.5),
    color: theme.palette.text.secondary,
    background: theme.palette.mode === 'dark'
      ? 'linear-gradient(145deg, #2d3748, #1a202c)'
      : baseBg,
    boxShadow: theme.palette.mode === 'dark'
      ? '3px 3px 8px rgba(0, 0, 0, 0.4), -3px -3px 8px rgba(45, 55, 72, 0.1)'
      : `3px 3px 8px ${shadowColorDark}, -3px -3px 8px ${shadowColorLight}`,
    transition: 'all 0.2s cubic-bezier(.25,.8,.25,1)',
    '&:hover': {
      background: theme.palette.mode === 'dark'
        ? 'linear-gradient(145deg, #374151, #2d3748)'
        : '#e9ecf0',
      transform: 'translateY(-1px)',
    },
    '&:active': {
      boxShadow: theme.palette.mode === 'dark'
        ? 'inset 2px 2px 5px rgba(0, 0, 0, 0.4), inset -2px -2px 5px rgba(45, 55, 72, 0.1)'
        : `inset 2px 2px 5px ${shadowColorDark}, inset -2px -2px 5px ${shadowColorLight}`,
    }
  }
});

const validationSchema = yup.object({
  category: yup.string().required('Category is required'),
  amount: yup
    .number()
    .required('Amount is required')
    .positive('Amount must be positive')
    .typeError('Amount must be a valid number'), // Added for better error handling
  description: yup.string().max(200, 'Description can be max 200 characters'),
  expense_date: yup
    .date()
    .required('Date is required')
    .max(new Date(), "Expense date cannot be in the future")
    .typeError('Please enter a valid date') // Added for better error handling
});

export default function ExpenseForm() {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useToast();
  const { expenseCategories, selectedExpense, status: expenseStatus } = useSelector((state) => state.expenses);
  const theme = useTheme();
  const styles = neumorphicStyles(theme);

  const formik = useFormik({
    initialValues: {
      category: '',
      amount: '',
      description: '',
      expense_date: new Date()
    },
    validationSchema,
    enableReinitialize: false,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        // Validate date is not null before converting
        if (!values.expense_date) {
          throw new Error('Please select a valid date');
        }

        const payload = {
          ...values,
          amount: Number(values.amount), // Ensure amount is a number
          expense_date: values.expense_date.toISOString(),
        };

        console.log('Form submitted with data:', payload);

        if (selectedExpense) {
          await dispatch(updateExpense({ id: selectedExpense._id, ...payload })).unwrap();
          enqueueSnackbar('Expense updated successfully', { variant: 'success' });
          dispatch(clearSelectedExpense());
        } else {
          await dispatch(addExpense(payload)).unwrap();
          enqueueSnackbar('Expense added successfully', { variant: 'success' });
        }
        
        // Reset form to initial state
        resetForm({
          values: { 
            category: '', 
            amount: '', 
            description: '', 
            expense_date: new Date() 
          }
        });
      } catch (error) {
        console.error('Error saving expense:', error);
        enqueueSnackbar(error.message || 'Error saving expense', { variant: 'error' });
      } finally {
        setSubmitting(false);
      }
    }
  });

  const handleCancel = () => {
    formik.resetForm({
      values: { 
        category: '', 
        amount: '', 
        description: '', 
        expense_date: new Date() 
      }
    });
    dispatch(clearSelectedExpense());
  };
  
  const isLoading = expenseStatus === 'loading';

  return (
    <Box component="form" onSubmit={formik.handleSubmit} noValidate sx={styles.formContainer}>
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            select
            id="category"
            name="category"
            label="Category"
            value={formik.values.category}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.category && Boolean(formik.errors.category)}
            helperText={formik.touched.category && formik.errors.category}
            sx={styles.textField}
            disabled={isLoading}
          >
            {expenseCategories?.map((category) => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="amount"
            name="amount"
            label="Amount"
            type="number"
            value={formik.values.amount}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.amount && Boolean(formik.errors.amount)}
            helperText={formik.touched.amount && formik.errors.amount}
            sx={styles.textField}
            disabled={isLoading}
            inputProps={{
              min: 0,
              step: 0.01
            }}
            InputProps={{
              startAdornment: <Box sx={{mr: 0.5, color: theme.palette.text.secondary}}>₵</Box>
            }}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <DatePicker
            label="Expense Date"
            value={formik.values.expense_date}
            onChange={(value) => {
              formik.setFieldValue('expense_date', value);
              // Manually trigger validation for this field
              if (value) {
                formik.setFieldTouched('expense_date', true);
                formik.validateField('expense_date');
              }
            }}
            onClose={() => formik.setFieldTouched('expense_date', true)}
            maxDate={new Date()}
            slotProps={{
              textField: {
                fullWidth: true,
                id: "expense_date",
                name: "expense_date",
                error: formik.touched.expense_date && Boolean(formik.errors.expense_date),
                helperText: formik.touched.expense_date && formik.errors.expense_date,
                onBlur: formik.handleBlur,
                disabled: isLoading,
                sx: styles.textField,
              },
              openPickerButton: {
                sx: { color: primaryAccent }
              }
            }}
            disabled={isLoading}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            id="description"
            name="description"
            label="Description (Optional)"
            multiline
            minRows={1}
            maxRows={3}
            value={formik.values.description}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.description && Boolean(formik.errors.description)}
            helperText={formik.touched.description && formik.errors.description}
            sx={styles.textField}
            disabled={isLoading}
          />
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 1.5 }}>
            {selectedExpense && (
              <Button
                variant="outlined"
                onClick={handleCancel}
                disabled={formik.isSubmitting || isLoading}
                sx={styles.cancelButton}
              >
                Cancel Edit
              </Button>
            )}
            <Button
              type="submit"
              variant="contained"
              disabled={formik.isSubmitting || isLoading || !formik.isValid}
              sx={styles.actionButton}
            >
              {formik.isSubmitting ? 'Saving...' : (selectedExpense ? 'Update Expense' : 'Add Expense')}
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
