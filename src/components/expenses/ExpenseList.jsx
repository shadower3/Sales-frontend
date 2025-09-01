import React, { useState, useMemo } from 'react'; // Added useMemo
import { useDispatch, useSelector } from 'react-redux'; // Added useSelector
import {
  // Paper, // Using Box with sx for container
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TablePagination,
  Box,
  TextField,
  MenuItem,
  Grid,
  Typography, // Added Typography
  Tooltip, // Added Tooltip
  useTheme,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, FilterList as FilterListIcon } from '@mui/icons-material'; // Added FilterListIcon
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { setSelectedExpense, deleteExpense } from '../../features/expenses/expenseSlice';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatCurrency } from '../../utils/formatters';

// Consistent Neomorphic values
const baseBg = '#f0f2f5';
const shadowColorDark = 'rgba(174, 174, 192, 0.4)';
const shadowColorLight = 'rgba(255, 255, 255, 0.9)';
const primaryAccent = '#764ba2';

const neumorphicStyles = (theme) => ({
  filterContainer: {
    padding: theme.spacing(2, 2.5, 1.5),
    borderRadius: '15px',
    background: theme.palette.mode === 'dark' 
      ? `linear-gradient(145deg, #2d3748, #1a202c)`
      : baseBg,
    boxShadow: theme.palette.mode === 'dark'
      ? `inset 4px 4px 8px rgba(0, 0, 0, 0.4), inset -4px -4px 8px rgba(45, 55, 72, 0.1)`
      : `inset 4px 4px 8px ${shadowColorDark}33, inset -4px -4px 8px ${shadowColorLight}AA`,
    mb: 2.5,
    '& .MuiTextField-root': {
      '& .MuiOutlinedInput-root': {
        backgroundColor: theme.palette.mode === 'dark' 
          ? 'rgba(45, 55, 72, 0.8)' 
          : '#ffffff',
      },
    },
  },
  inputField: { // For TextField, Select, DatePicker in filters
    '& .MuiOutlinedInput-root': {
      borderRadius: '10px', // Slightly smaller radius for filter inputs
      background: theme.palette.mode === 'dark'
        ? 'rgba(45, 55, 72, 0.8)'
        : baseBg,
      fontSize: '0.9rem', // Smaller font for filter inputs
      boxShadow: theme.palette.mode === 'dark'
        ? `inset 2px 2px 5px rgba(0, 0, 0, 0.3), inset -2px -2px 5px rgba(45, 55, 72, 0.1)`
        : `inset 2px 2px 5px rgba(174, 174, 192, 0.2), inset -2px -2px 5px rgba(255, 255, 255, 0.7)`,
      '& fieldset': { border: 'none' },
      '&:hover': {
        boxShadow: theme.palette.mode === 'dark'
          ? `inset 3px 3px 6px rgba(0, 0, 0, 0.4), inset -3px -3px 6px rgba(45, 55, 72, 0.15)`
          : `inset 3px 3px 6px rgba(174, 174, 192, 0.25), inset -3px -3px 6px rgba(255, 255, 255, 0.8)`,
      },
      '&.Mui-focused': {
        background: theme.palette.mode === 'dark'
          ? 'rgba(45, 55, 72, 0.9)'
          : '#e9ecf0',
        boxShadow: theme.palette.mode === 'dark'
          ? `inset 3px 3px 6px rgba(0, 0, 0, 0.5), inset -3px -3px 6px rgba(45, 55, 72, 0.2), 0 0 0 1px ${primaryAccent}30`
          : `inset 3px 3px 6px rgba(174, 174, 192, 0.3), inset -3px -3px 6px rgba(255, 255, 255, 1), 0 0 0 1px ${primaryAccent}30`,
      },
    },
    '& .MuiInputLabel-outlined': {
      color: theme.palette.text.secondary,
      fontSize: '0.9rem',
      '&.MuiInputLabel-shrink': {
          background: theme.palette.mode === 'dark'
            ? 'rgba(45, 55, 72, 0.8)'
            : baseBg,
          padding: '0 3px',
          marginLeft: '-3px',
      }
    },
  },
  tableContainer: {
    borderRadius: '15px',
    background: theme.palette.mode === 'dark'
      ? `linear-gradient(145deg, #2d3748, #1a202c)`
      : `linear-gradient(145deg, #e6e9ef, ${baseBg})`,
    boxShadow: theme.palette.mode === 'dark'
      ? `6px 6px 12px rgba(0, 0, 0, 0.4), -6px -6px 12px rgba(45, 55, 72, 0.1)`
      : `6px 6px 12px ${shadowColorDark}, -6px -6px 12px ${shadowColorLight}`, // Outset for table container
    overflow: 'hidden',
    // Override Material-UI's stickyHeader default styling
    '& .MuiTableHead-root .MuiTableCell-head': {
      backgroundColor: theme.palette.mode === 'dark'
        ? 'rgba(26, 32, 44, 0.9) !important'
        : 'transparent !important',
    },
  },
  tableHeaderCell: {
    background: theme.palette.mode === 'dark'
      ? 'rgba(26, 32, 44, 0.8)'
      : 'transparent',
    fontWeight: 'bold',
    color: theme.palette.text.primary, // Darker text for header
    borderBottom: `2px solid ${primaryAccent}55`, // Accent border for header
    padding: theme.spacing(1.2, 1.5),
  },
  tableCell: {
    borderBottom: `1px solid ${shadowColorDark}22`,
    padding: theme.spacing(1.2, 1.5),
    color: theme.palette.text.secondary,
  },
  actionIconButton: {
    padding: theme.spacing(0.7),
    borderRadius: '8px',
    background: theme.palette.mode === 'dark'
      ? 'rgba(45, 55, 72, 0.8)'
      : baseBg,
    boxShadow: theme.palette.mode === 'dark'
      ? `2px 2px 5px rgba(0, 0, 0, 0.3), -2px -2px 5px rgba(45, 55, 72, 0.1)`
      : `2px 2px 5px ${shadowColorDark}, -2px -2px 5px ${shadowColorLight}`,
    transition: 'all 0.15s ease',
    '&:hover': {
      background: theme.palette.mode === 'dark'
        ? 'rgba(45, 55, 72, 0.9)'
        : '#e9ecf0',
      transform: 'scale(1.1)',
    },
    '&:active': {
        boxShadow: theme.palette.mode === 'dark'
          ? `inset 1px 1px 3px rgba(0, 0, 0, 0.4), inset -1px -1px 3px rgba(45, 55, 72, 0.1)`
          : `inset 1px 1px 3px ${shadowColorDark}, inset -1px -1px 3px ${shadowColorLight}`,
    }
  },
  pagination: {
    mt: 1.5,
    pt: 1.5,
    borderTop: `1px solid ${shadowColorDark}22`,
    '& .MuiTablePagination-toolbar': {
        color: theme.palette.text.secondary,
    },
    '& .MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
        color: theme.palette.text.secondary,
    },
    '& .MuiSvgIcon-root': {
        color: primaryAccent,
    },
    '& .MuiButtonBase-root.Mui-disabled .MuiSvgIcon-root': { // Disabled pagination buttons
        color: theme.palette.action.disabled,
    }
  }
});

// Props for ExpenseList are expenses and categories from parent (Expenses.jsx)
export default function ExpenseList({ expenses, categories }) {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useToast();
  const theme = useTheme();
  const styles = neumorphicStyles(theme);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filters, setFilters] = useState({
    category: '',
    startDate: null,
    endDate: null,
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleEdit = (expense) => {
    dispatch(setSelectedExpense(expense));
    // Scroll to form if it's on the same page and out of view
    const formElement = document.getElementById('expense-form-section'); // Assuming ExpenseForm has an id or ref
    if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDelete = async (id) => {
    // A more user-friendly confirmation dialog might be better
    if (window.confirm('Are you sure you want to delete this expense? This action cannot be undone.')) {
      try {
        await dispatch(deleteExpense(id)).unwrap();
        enqueueSnackbar('Expense deleted successfully', { variant: 'success' });
      } catch (error) {
        enqueueSnackbar(error.message || 'Error deleting expense', { variant: 'error' });
      }
    }
  };

  const handleFilterChange = (field) => (value) => {
    // For date pickers, value might be a Date object or null
    // For TextField (select), value is string
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(0); // Reset to first page on filter change
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      if (filters.category && expense.category !== filters.category) return false;
      // Ensure date comparison is correct (start of day for startDate, end of day for endDate)
      if (filters.startDate) {
        const expenseDate = new Date(expense.expense_date);
        const filterStartDate = new Date(filters.startDate);
        filterStartDate.setHours(0, 0, 0, 0); // Start of the filter day
        if (expenseDate < filterStartDate) return false;
      }
      if (filters.endDate) {
        const expenseDate = new Date(expense.expense_date);
        const filterEndDate = new Date(filters.endDate);
        filterEndDate.setHours(23, 59, 59, 999); // End of the filter day
        if (expenseDate > filterEndDate) return false;
      }
      return true;
    }).sort((a, b) => new Date(b.expense_date) - new Date(a.expense_date)); // Sort by date descending
  }, [expenses, filters]);

  const displayedExpenses = filteredExpenses
    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    // The parent Expenses.jsx component already wraps this in a neumorphic container
    <Box>
      <Box sx={styles.filterContainer}>
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'medium', color: theme.palette.text.secondary, display:'flex', alignItems:'center', gap:0.5 }}>
            <FilterListIcon fontSize="small"/> Filter Expenses
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              select
              label="Category"
              value={filters.category}
              onChange={(e) => handleFilterChange('category')(e.target.value)}
              sx={styles.inputField}
              size="small"
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <DatePicker
              label="Start Date"
              value={filters.startDate}
              onChange={handleFilterChange('startDate')}
              sx={styles.inputField}
              slotProps={{ 
                textField: { fullWidth: true, size: 'small' },
                openPickerButton: { sx: { color: primaryAccent } }
            }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <DatePicker
              label="End Date"
              value={filters.endDate}
              onChange={handleFilterChange('endDate')}
              minDate={filters.startDate || undefined} // End date cannot be before start date
              sx={styles.inputField}
              slotProps={{ 
                textField: { fullWidth: true, size: 'small' },
                openPickerButton: { sx: { color: primaryAccent } }
            }}
            />
          </Grid>
        </Grid>
      </Box>

      {displayedExpenses.length === 0 && filteredExpenses.length > 0 && (
          <Typography sx={{textAlign: 'center', my:2, color: theme.palette.text.secondary}}>
              No expenses on this page, try another page.
          </Typography>
      )}
      {filteredExpenses.length === 0 && (
          <Typography sx={{textAlign: 'center', my: 3, color: theme.palette.text.secondary}}>
              No expenses match your current filters.
          </Typography>
      )}

      {filteredExpenses.length > 0 && (
        <TableContainer sx={styles.tableContainer}>
            <Table stickyHeader aria-label="expense list table">
            <TableHead>
                <TableRow>
                <TableCell sx={styles.tableHeaderCell}>Date</TableCell>
                <TableCell sx={styles.tableHeaderCell}>Category</TableCell>
                <TableCell sx={styles.tableHeaderCell}>Description</TableCell>
                <TableCell align="right" sx={styles.tableHeaderCell}>Amount</TableCell>
                <TableCell align="center" sx={styles.tableHeaderCell}>Actions</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {displayedExpenses.map((expense) => (
                <TableRow key={expense._id} hover>
                    <TableCell sx={styles.tableCell}>{formatDate(expense.expense_date)}</TableCell>
                    <TableCell sx={styles.tableCell}>{expense.category}</TableCell>
                    <TableCell sx={{...styles.tableCell, maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={expense.description}>
                        {expense.description || '-'}
                    </TableCell>
                    <TableCell align="right" sx={{...styles.tableCell, fontWeight:'medium', color: theme.palette.text.primary}}>
                    {formatCurrency(expense.amount)}
                    </TableCell>
                    <TableCell align="center" sx={styles.tableCell}>
                    <Tooltip title="Edit Expense">
                        <IconButton
                        size="small"
                        onClick={() => handleEdit(expense)}
                        sx={{...styles.actionIconButton, color: primaryAccent, mr: 0.5}}
                        >
                        <EditIcon fontSize="inherit" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Expense">
                        <IconButton
                        size="small"
                        onClick={() => handleDelete(expense._id)}
                        sx={{...styles.actionIconButton, color: theme.palette.error.main, ml: 0.5}}
                        >
                        <DeleteIcon fontSize="inherit" />
                        </IconButton>
                    </Tooltip>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </TableContainer>
      )}
      {filteredExpenses.length > 0 && (
        <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div" // Needs to be div for sx styling to apply properly on Paper
            count={filteredExpenses.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={styles.pagination}
        />
      )}
    </Box>
  );
}
