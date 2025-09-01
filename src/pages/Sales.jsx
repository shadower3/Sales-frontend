import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Grid,
  Typography,
  Card, // Keep Card for structure, style with sx
  CardContent,
  TextField,
  Button,
  IconButton,
  Autocomplete,
  Chip, // Chip can be styled neomorphically too if needed
  Divider,
  // Paper, // Using Card instead of Paper for consistency
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  CircularProgress,
  InputAdornment, // For quantity adjustment
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as CartIcon,
  Receipt as ReceiptIcon,
  PointOfSale as PointOfSaleIcon, // For page title
  ProductionQuantityLimits as NoStockIcon,
} from '@mui/icons-material';
import axiosInstance from '../utils/axios';
import { useToast } from '../hooks/useToast';


// Consistent Neomorphic values
const baseBg = '#f0f2f5';
const shadowColorDark = 'rgba(174, 174, 192, 0.4)';
const shadowColorLight = 'rgba(255, 255, 255, 0.9)';
const primaryAccent = '#764ba2';
const secondaryAccent = '#667eea';

const neumorphicStyles = (theme) => ({
  mainCard: {
    borderRadius: '20px',
    background: theme.palette.mode === 'dark' 
      ? `linear-gradient(145deg, #2d3748, #1a202c)`
      : `linear-gradient(145deg, #e6e9ef, ${baseBg})`,
    boxShadow: theme.palette.mode === 'dark'
      ? `8px 8px 16px rgba(0, 0, 0, 0.4), -8px -8px 16px rgba(45, 55, 72, 0.1)`
      : `8px 8px 16px ${shadowColorDark}, -8px -8px 16px ${shadowColorLight}`,
    p: { xs: 2, sm: 2.5 },
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  sectionTitle: {
    fontWeight: 'bold',
    color: theme.palette.mode === 'dark' ? '#e2e8f0' : primaryAccent,
    mb: 2,
    display: 'flex',
    alignItems: 'center',
    gap: 1,
  },
  inputField: { // For Autocomplete TextField and Quantity TextField
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      background: theme.palette.mode === 'dark' ? '#2d3748' : baseBg,
      boxShadow: theme.palette.mode === 'dark'
        ? `inset 3px 3px 7px rgba(0, 0, 0, 0.4), inset -3px -3px 7px rgba(45, 55, 72, 0.1)`
        : `inset 3px 3px 7px rgba(174, 174, 192, 0.25), inset -3px -3px 7px rgba(255, 255, 255, 0.8)`,
      '& fieldset': { border: 'none' },
      '&:hover': {
        boxShadow: theme.palette.mode === 'dark'
          ? `inset 4px 4px 9px rgba(0, 0, 0, 0.5), inset -4px -4px 9px rgba(45, 55, 72, 0.15)`
          : `inset 4px 4px 9px rgba(174, 174, 192, 0.3), inset -4px -4px 9px rgba(255, 255, 255, 0.9)`,
      },
      '&.Mui-focused': {
        background: theme.palette.mode === 'dark' ? '#374151' : '#e9ecf0',
        boxShadow: theme.palette.mode === 'dark'
          ? `inset 4px 4px 9px rgba(0, 0, 0, 0.6), inset -4px -4px 9px rgba(45, 55, 72, 0.2), 0 0 0 2px ${primaryAccent}40`
          : `inset 4px 4px 9px rgba(174, 174, 192, 0.35), inset -4px -4px 9px rgba(255, 255, 255, 1), 0 0 0 2px ${primaryAccent}40`,
      },
    },
    '& .MuiInputLabel-outlined': {
      color: theme.palette.text.secondary,
      '&.MuiInputLabel-shrink': {
        background: theme.palette.mode === 'dark' ? '#2d3748' : baseBg,
        padding: '0 4px',
      }
    },
    '& .MuiInputBase-input': {
      color: theme.palette.text.primary,
    },
  },
  actionButton: { // For Add to Cart and Complete Sale
    borderRadius: '12px',
    textTransform: 'none',
    fontWeight: 'bold',
    padding: theme.spacing(1.5, 2), // Standardized padding
    background: `linear-gradient(135deg, ${primaryAccent}, ${secondaryAccent})`,
    color: '#fff',
    boxShadow: `4px 4px 10px ${shadowColorDark}, -4px -4px 10px ${shadowColorLight}`,
    transition: 'all 0.2s cubic-bezier(.25,.8,.25,1)',
    '&:hover': {
      background: `linear-gradient(135deg, ${secondaryAccent}, ${primaryAccent})`,
      transform: 'translateY(-2px) scale(1.02)',
      boxShadow: `6px 6px 14px ${shadowColorDark}, -6px -6px 14px ${shadowColorLight}`,
    },
    '&:active': {
        transform: 'translateY(1px) scale(0.99)',
        boxShadow: `inset 3px 3px 6px rgba(0,0,0,0.2), inset -3px -3px 6px rgba(255,255,255,0.1)`,
    },
    '&.Mui-disabled': {
        background: theme.palette.action.disabledBackground,
        boxShadow: 'none',
    }
  },
  tableContainer: {
    borderRadius: '15px',
    background: theme.palette.mode === 'dark' 
      ? `linear-gradient(145deg, #2d3748, #1a202c)`
      : baseBg,
    boxShadow: theme.palette.mode === 'dark'
      ? `inset 5px 5px 12px rgba(0, 0, 0, 0.4), inset -5px -5px 12px rgba(45, 55, 72, 0.1)`
      : `inset 5px 5px 12px rgba(174, 174, 192, 0.2), inset -5px -5px 12px rgba(255, 255, 255, 0.7)`,
    overflow: 'hidden',
    mt: 2,
  },
  tableHeaderCell: {
    background: 'transparent',
    fontWeight: 'bold',
    color: theme.palette.text.primary,
    borderBottom: theme.palette.mode === 'dark' 
      ? `1px solid rgba(255, 255, 255, 0.1)` 
      : `1px solid ${shadowColorDark}33`,
  },
  tableCell: {
    color: theme.palette.text.primary,
    borderBottom: theme.palette.mode === 'dark' 
      ? `1px solid rgba(255, 255, 255, 0.05)` 
      : `1px solid ${shadowColorDark}22`,
  },
  quantityIconButton: {
    background: theme.palette.mode === 'dark' ? '#2d3748' : baseBg,
    borderRadius: '8px',
    padding: theme.spacing(0.5),
    margin: theme.spacing(0, 0.5),
    boxShadow: theme.palette.mode === 'dark'
      ? `2px 2px 4px rgba(0, 0, 0, 0.4), -2px -2px 4px rgba(45, 55, 72, 0.1)`
      : `2px 2px 4px ${shadowColorDark}, -2px -2px 4px ${shadowColorLight}`,
    transition: 'all 0.1s ease',
    color: primaryAccent,
    '&:hover': {
      background: theme.palette.mode === 'dark' ? '#374151' : '#e9ecf0',
      transform: 'scale(1.05)',
    },
    '&:active': {
      boxShadow: theme.palette.mode === 'dark'
        ? `inset 1px 1px 2px rgba(0, 0, 0, 0.4), inset -1px -1px 2px rgba(45, 55, 72, 0.1)`
        : `inset 1px 1px 2px ${shadowColorDark}, inset -1px -1px 2px ${shadowColorLight}`,
    }
  },
  dialog: {
    '& .MuiDialog-paper': {
      borderRadius: '20px',
      background: theme.palette.mode === 'dark' ? '#1e293b' : baseBg,
      boxShadow: theme.palette.mode === 'dark'
        ? `10px 10px 25px rgba(0, 0, 0, 0.4), -10px -10px 25px rgba(30, 41, 59, 0.1)`
        : `10px 10px 25px ${shadowColorDark}, -10px -10px 25px ${shadowColorLight}`,
      padding: theme.spacing(1),
    }
  },
  dialogTitle: {
    fontWeight: 'bold', 
    color: theme.palette.mode === 'dark' ? '#e2e8f0' : primaryAccent, 
    textAlign: 'center', 
    pb: 1, 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 1
  },
  dialogActionButton: { // For dialog buttons like Close, Print
    borderRadius: '10px',
    textTransform: 'none',
    fontWeight: 600,
    padding: theme.spacing(1, 2.5),
    minWidth: '100px',
    transition: 'all 0.2s ease',
    boxShadow: `3px 3px 8px ${shadowColorDark}, -3px -3px 8px ${shadowColorLight}`,
    '&:hover': {
      transform: 'translateY(-1px)',
      boxShadow: `4px 4px 10px ${shadowColorDark}, -4px -4px 10px ${shadowColorLight}`,
    }
  },
});

export default function Sales() {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState(null);
  const [processingSale, setProcessingSale] = useState(false);
  
  const { enqueueSnackbar } = useToast();
  const theme = useTheme();
  const styles = neumorphicStyles(theme);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const response = await axiosInstance.get('/products');
      setProducts(response.data.filter(p => p.stock_quantity > 0)); // Only show products in stock
    } catch (error) {
      enqueueSnackbar(error.response?.data?.error || 'Error fetching products', { variant: 'error' });
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleAddToCart = () => {
    if (!selectedProduct) {
      enqueueSnackbar('Please select a product', { variant: 'error' });
      return;
    }
    const numQuantity = Number(quantity);
    if (numQuantity <= 0) {
      enqueueSnackbar('Please enter a valid quantity', { variant: 'error' });
      return;
    }
    if (numQuantity > selectedProduct.stock_quantity) {
      enqueueSnackbar(`Not enough stock. Only ${selectedProduct.stock_quantity} available.`, { variant: 'error' });
      return;
    }

    const existingItemIndex = cartItems.findIndex(item => item.product._id === selectedProduct._id);

    if (existingItemIndex > -1) {
      const updatedCartItems = [...cartItems];
      const newQuantity = updatedCartItems[existingItemIndex].quantity + numQuantity;
      if (newQuantity > selectedProduct.stock_quantity) {
        enqueueSnackbar(`Cannot add. Total quantity would exceed stock. Only ${selectedProduct.stock_quantity - updatedCartItems[existingItemIndex].quantity} more can be added.`, { variant: 'error' });
        return;
      }
      updatedCartItems[existingItemIndex].quantity = newQuantity;
      setCartItems(updatedCartItems);
    } else {
      setCartItems([...cartItems, { product: selectedProduct, quantity: numQuantity }]);
    }

    setSelectedProduct(null); // Clear selection
    setQuantity(1); // Reset quantity
    enqueueSnackbar(`${selectedProduct.name} added to cart`, { variant: 'success' });
  };

  const handleQuantityChangeInCart = (productId, change) => {
    setCartItems(prevCartItems => {
      const itemIndex = prevCartItems.findIndex(item => item.product._id === productId);
      if (itemIndex === -1) return prevCartItems;

      const updatedCartItems = [...prevCartItems];
      const item = updatedCartItems[itemIndex];
      const newQuantity = item.quantity + change;

      if (newQuantity <= 0) {
        // Remove item if quantity is zero or less
        updatedCartItems.splice(itemIndex, 1);
        enqueueSnackbar(`${item.product.name} removed from cart`, { variant: 'info' });
      } else if (newQuantity > item.product.stock_quantity) {
        enqueueSnackbar(`Not enough stock for ${item.product.name}. Max ${item.product.stock_quantity}.`, { variant: 'error' });
        return prevCartItems; // Do not update if exceeding stock
      } else {
        updatedCartItems[itemIndex] = { ...item, quantity: newQuantity };
      }
      return updatedCartItems;
    });
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => 
      total + (item.product.price * item.quantity), 0
    );
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      enqueueSnackbar('Your cart is empty. Please add some products.', { variant: 'error' });
      return;
    }
    setProcessingSale(true);
    try {
      const saleData = {
        items: cartItems.map(item => ({
          product_id: item.product._id,
          quantity: item.quantity
        })),
        customer_name: customerName.trim() || 'Walk-in Customer'
      };
      const response = await axiosInstance.post('/sales', saleData);

      // The backend returns the sale object directly, not wrapped in a 'sale' property
      const createdSale = response.data;
      
      setCurrentReceipt({
        _id: createdSale._id,
        customer_name: createdSale.customer_name,
        sale_date: createdSale.sale_date,
        items: cartItems, // Use cartItems for detailed product info on receipt
        total: createdSale.total_amount,
        date: new Date(createdSale.sale_date).toLocaleString()
      });
      setIsReceiptDialogOpen(true);
      setCartItems([]);
      setCustomerName('');
      fetchProducts(); // Refresh products to get updated stock
      enqueueSnackbar('Sale completed successfully!', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(error.response?.data?.error || error.message || 'Error processing sale', { variant: 'error' });
    } finally {
      setProcessingSale(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: theme.palette.text.primary, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <PointOfSaleIcon fontSize="large" sx={{color: primaryAccent}}/> Create New Sale
      </Typography>
      <Grid container spacing={3}>
        {/* Product Selection & Cart Section */}
        <Grid item xs={12} md={7} lg={8}>
          <Card sx={styles.mainCard}>
            <CardContent sx={{flexGrow: 1, display: 'flex', flexDirection: 'column'}}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: theme.palette.text.secondary }}>
                Add Products to Cart
              </Typography>
              <Grid container spacing={2} alignItems="center" sx={{mb: 2.5}}>
                <Grid item xs={12} sm={6} md={7}>
                  <Autocomplete
                    options={products}
                    getOptionLabel={(option) => `${option.name} (Stock: ${option.stock_quantity})`}
                    value={selectedProduct}
                    onChange={(_, newValue) => {
                        setSelectedProduct(newValue);
                        if (newValue && newValue.stock_quantity < quantity) setQuantity(newValue.stock_quantity > 0 ? newValue.stock_quantity : 1);
                        else if (newValue && newValue.stock_quantity > 0 && quantity === 0) setQuantity(1);
                    }}
                    loading={loadingProducts}
                    isOptionEqualToValue={(option, value) => option._id === value._id}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Select Product"
                        fullWidth
                        sx={{
                          ...styles.inputField,
                          '& .MuiInputBase-input': {
                            color: theme.palette.text.primary,
                          },
                        }}
                        InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loadingProducts ? <CircularProgress color="inherit" size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                      />
                    )}
                    renderOption={(props, option) => (
                      <Box component="li" {...props} key={option._id}>
                        <Box sx={{width: '100%'}}>
                          <Typography variant="subtitle1">{option.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            Stock: {option.stock_quantity} | Price: ₵{option.price.toFixed(2)}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                    noOptionsText={loadingProducts ? "Loading products..." : "No products available or found"}
                    sx={{
                      '& .MuiAutocomplete-option': {
                        color: theme.palette.text.primary,
                      },
                      '& .MuiAutocomplete-noOptions': {
                        color: theme.palette.text.secondary,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={3} md={2}>
                  <TextField
                    type="number"
                    label="Qty"
                    value={quantity}
                    onChange={(e) => {
                        const val = parseInt(e.target.value);
                        if (val > 0) {
                            if (selectedProduct && val > selectedProduct.stock_quantity) {
                                setQuantity(selectedProduct.stock_quantity);
                                enqueueSnackbar(`Max quantity for ${selectedProduct.name} is ${selectedProduct.stock_quantity}`, { variant: 'info' });
                            } else {
                                setQuantity(val);
                            }
                        } else if (e.target.value === "") {
                            setQuantity("");
                        }
                    }}
                    fullWidth
                    InputProps={{ 
                      inputProps: { min: 1 }, 
                      sx: { 
                        paddingRight: '0px',
                        color: theme.palette.text.primary,
                      } 
                    }}
                    sx={{
                      ...styles.inputField,
                      '& .MuiInputBase-input': {
                        color: theme.palette.text.primary,
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={3} md={3}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={handleAddToCart}
                    startIcon={<AddIcon />}
                    sx={{...styles.actionButton, height: '56px'}} // Match TextField height
                    disabled={!selectedProduct || Number(quantity) <= 0}
                  >
                    Add
                  </Button>
                </Grid>
              </Grid>

              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: theme.palette.text.secondary, mt: 1 }}>
                Shopping Cart
              </Typography>
              {cartItems.length === 0 ? (
                <Box sx={{flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p:3, borderRadius: '15px', 
                  background: theme.palette.mode === 'dark' 
                    ? `linear-gradient(145deg, #2d3748, #1a202c)`
                    : baseBg, 
                  boxShadow: theme.palette.mode === 'dark'
                    ? `inset 3px 3px 6px rgba(0, 0, 0, 0.4), inset -3px -3px 6px rgba(45, 55, 72, 0.1)`
                    : `inset 3px 3px 6px ${shadowColorDark}33, inset -3px -3px 6px ${shadowColorLight}AA`}}>
                    <NoStockIcon sx={{fontSize: '3rem', color: theme.palette.text.disabled, mb: 1}}/>
                  <Typography color="text.secondary" align="center">
                    Your cart is currently empty.
                  </Typography>
                </Box>
              ) : (
                <TableContainer sx={styles.tableContainer}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={styles.tableHeaderCell}>Product</TableCell>
                        <TableCell align="center" sx={styles.tableHeaderCell}>Quantity</TableCell>
                        <TableCell align="right" sx={styles.tableHeaderCell}>Unit Price</TableCell>
                        <TableCell align="right" sx={styles.tableHeaderCell}>Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cartItems.map((item) => (
                        <TableRow key={item.product._id} hover>
                          <TableCell sx={styles.tableCell}>{item.product.name}</TableCell>
                          <TableCell align="center" sx={styles.tableCell}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <IconButton size="small" sx={styles.quantityIconButton} onClick={() => handleQuantityChangeInCart(item.product._id, -1)}>
                                <RemoveIcon fontSize="inherit"/>
                              </IconButton>
                              <Typography sx={{ mx: 1.5, fontWeight: 'medium' }}>{item.quantity}</Typography>
                              <IconButton size="small" sx={styles.quantityIconButton} onClick={() => handleQuantityChangeInCart(item.product._id, 1)}>
                                <AddIcon fontSize="inherit"/>
                              </IconButton>
                            </Box>
                          </TableCell>
                          <TableCell align="right" sx={styles.tableCell}>
                            ₵{item.product.price.toFixed(2)}
                          </TableCell>
                          <TableCell align="right" sx={{...styles.tableCell, fontWeight:'bold'}}>
                            ₵{(item.product.price * item.quantity).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Checkout Section */}
        <Grid item xs={12} md={5} lg={4}>
          <Card
            component={motion.div}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
            sx={styles.mainCard}
          >
            <CardContent sx={{flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
              <Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: theme.palette.text.secondary }}>
                  Order Summary
                </Typography>
                <TextField
                  fullWidth
                  label="Customer Name (Optional)"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  margin="normal"
                  placeholder="Walk-in Customer"
                  sx={{
                    ...styles.inputField, 
                    mb: 2.5,
                    '& .MuiInputBase-input': {
                      color: theme.palette.text.primary,
                    },
                    '& .MuiInputBase-input::placeholder': {
                      color: theme.palette.text.secondary,
                      opacity: 1,
                    },
                  }}
                />
                <Divider sx={{ my: 2, background: `${shadowColorDark}33` }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" sx={{ color: theme.palette.text.primary }}>
                    Total Items:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'medium', color: theme.palette.text.primary }}>
                    {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body1" sx={{ color: theme.palette.text.primary }}>
                    Subtotal:
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'medium', color: theme.palette.text.primary }}>
                    ₵{calculateTotal().toFixed(2)}
                  </Typography>
                </Box>
                {/* Add Tax/Discount fields here if needed */}
                <Divider sx={{ my: 2, background: `${shadowColorDark}33` }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2.5 }}>
                  <Typography variant="h5" sx={{fontWeight: 'bold'}}>Grand Total:</Typography>
                  <Typography variant="h5" color={primaryAccent} sx={{fontWeight: 'bold'}}>
                    ₵{calculateTotal().toFixed(2)}
                  </Typography>
                </Box>
              </Box>
              <Button
                variant="contained"
                fullWidth
                size="large"
                startIcon={<CartIcon />}
                onClick={handleCheckout}
                disabled={cartItems.length === 0 || processingSale}
                sx={styles.actionButton}
              >
                {processingSale ? <CircularProgress size={24} color="inherit"/> : 'Complete Sale'}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Receipt Dialog */}
      <Dialog
        open={isReceiptDialogOpen}
        onClose={() => setIsReceiptDialogOpen(false)}
        PaperProps={{ sx: styles.dialog['& .MuiDialog-paper'] }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={styles.dialogTitle}>
          <ReceiptIcon /> Sale Receipt
        </DialogTitle>
        <DialogContent dividers sx={{background: `${baseBg}CC`}} id="receipt-dialog-content"> {/* Slight transparency for content area */}
          {currentReceipt && (
            <Box sx={{ p: {xs: 1, sm: 2} }}>
              <Grid container spacing={1} sx={{mb: 2}}>
                <Grid item xs={6}>
                    <Typography variant="body1"><strong>Receipt ID:</strong> {currentReceipt._id.slice(-8)}</Typography>
                </Grid>
                <Grid item xs={6} sx={{textAlign: 'right'}}>
                    <Typography variant="body1"><strong>Date:</strong> {currentReceipt.date}</Typography>
                </Grid>
                 <Grid item xs={12}>
                    <Typography variant="body1"><strong>Customer:</strong> {currentReceipt.customer_name}</Typography>
                </Grid>
              </Grid>
              
              <TableContainer sx={{borderRadius: '10px', background: baseBg, boxShadow: `inset 2px 2px 5px ${shadowColorDark}44, inset -2px -2px 5px ${shadowColorLight}BB`}}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{...styles.tableHeaderCell, borderTopLeftRadius: '10px'}}>Item</TableCell>
                      <TableCell align="center" sx={styles.tableHeaderCell}>Qty</TableCell>
                      <TableCell align="right" sx={styles.tableHeaderCell}>Price</TableCell>
                      <TableCell align="right" sx={{...styles.tableHeaderCell, borderTopRightRadius: '10px'}}>Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {currentReceipt.items.map((item) => (
                      <TableRow key={item.product._id}>
                        <TableCell sx={styles.tableCell}>{item.product.name}</TableCell>
                        <TableCell align="center" sx={styles.tableCell}>{item.quantity}</TableCell>
                        <TableCell align="right" sx={styles.tableCell}>
                          ₵{item.product.price.toFixed(2)}
                        </TableCell>
                        <TableCell align="right" sx={styles.tableCell}>
                          ₵{(item.product.price * item.quantity).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ mt: 2.5, display: 'flex', justifyContent: 'flex-end' }}>
                <Typography variant="h6" sx={{fontWeight: 'bold'}}>
                  Total Paid: ₵{currentReceipt.total.toFixed(2)}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{justifyContent: 'space-between', p:2}}>
          <Button onClick={() => setIsReceiptDialogOpen(false)} sx={{...styles.dialogActionButton, background: baseBg, color: theme.palette.text.secondary}}>Close</Button>
          <Button
            variant="contained"
            startIcon={<ReceiptIcon />}
            onClick={() => {
              try {
                const printContents = document.getElementById('receipt-dialog-content')?.innerHTML;
                if (printContents) {
                  const printWindow = window.open('', '_blank', 'width=600,height=800');
                  printWindow.document.write(`
                    <html>
                      <head>
                        <title>Sale Receipt</title>
                        <style>
                          body { 
                            font-family: Arial, sans-serif; 
                            margin: 20px; 
                            font-size: 12px;
                          } 
                          table { 
                            width: 100%; 
                            border-collapse: collapse; 
                            margin: 10px 0;
                          } 
                          th, td { 
                            border: 1px solid #ccc; 
                            padding: 8px; 
                            text-align: left; 
                          }
                          th {
                            background-color: #f5f5f5;
                            font-weight: bold;
                          }
                          .total { 
                            text-align: right; 
                            font-weight: bold; 
                            font-size: 14px;
                          }
                          .header {
                            text-align: center;
                            margin-bottom: 20px;
                          }
                          .receipt-info {
                            margin-bottom: 15px;
                          }
                        </style>
                      </head>
                      <body>
                        <div class="header">
                          <h2>Sales Receipt</h2>
                        </div>
                        ${printContents}
                      </body>
                    </html>
                  `);
                  printWindow.document.close();
                  printWindow.focus();
                  setTimeout(() => {
                    printWindow.print();
                    printWindow.close();
                  }, 500);
                } else {
                  enqueueSnackbar("Could not find receipt content to print.", { variant: 'error' });
                }
              } catch (error) {
                enqueueSnackbar("Error printing receipt: " + error.message, { variant: 'error' });
              }
 
           }}
            sx={{...styles.dialogActionButton, background: primaryAccent, color: '#fff'}}
 
         >
            Print Receipt
          </Button>
 
       </DialogActions>
      </Dialog>
    </Box>
  );
}














