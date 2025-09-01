import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Grid,
  Chip,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography, // Added Typography
  useTheme, // Added useTheme
  CircularProgress, // Added CircularProgress
  Select, // Added Select
  MenuItem, // Added MenuItem
  FormControl, // Added FormControl
  InputLabel, // Added InputLabel
} from '@mui/material';
import { 
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Warning as WarningIcon,
  Inventory2Outlined as ProductIcon, // Example for card
} from '@mui/icons-material';
import axiosInstance from '../utils/axios';
import { useToast } from '../hooks/useToast';
import { useCurrency } from '../hooks/useCurrency';

// Consistent Neomorphic values from a shared source or defined here
const baseBg = '#f0f2f5';
const shadowColorDark = 'rgba(174, 174, 192, 0.4)';
const shadowColorLight = 'rgba(255, 255, 255, 0.9)';
const primaryAccent = '#764ba2'; // Primary purple accent
const secondaryAccent = '#667eea'; // Secondary blue/purple accent

const neumorphicStyles = (theme) => ({
  pageContainer: {
    p: { xs: 2, md: 3 },
    background: theme.palette.mode === 'dark' ? '#1e293b' : baseBg,
    minHeight: 'calc(100vh - 64px - 48px)',
    borderRadius: '0px',
  },
  searchAndAddContainer: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap', // Allow wrapping on small screens
    gap: theme.spacing(2), // Spacing between search and add button
    mb: 3,
  },
  searchInput: {
    flexGrow: 1,
    minWidth: '250px',
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      background: theme.palette.mode === 'dark' ? '#2d3748' : baseBg,
      boxShadow: theme.palette.mode === 'dark'
        ? `inset 4px 4px 8px rgba(0, 0, 0, 0.4), inset -4px -4px 8px rgba(45, 55, 72, 0.1)`
        : `inset 4px 4px 8px rgba(174, 174, 192, 0.25), inset -4px -4px 8px rgba(255, 255, 255, 0.8)`,
      '& fieldset': { border: 'none' },
      '& input': {
        color: theme.palette.text.primary,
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
    },
  },
  addButton: {
    borderRadius: '12px',
    background: `linear-gradient(135deg, ${primaryAccent}, ${secondaryAccent})`,
    color: '#fff',
    boxShadow: `4px 4px 10px ${shadowColorDark}, -4px -4px 10px ${shadowColorLight}`,
    fontWeight: 600,
    textTransform: 'none',
    padding: theme.spacing(1.2, 2.5),
    transition: 'all 0.2s cubic-bezier(.25,.8,.25,1)',
    '&:hover': {
      background: `linear-gradient(135deg, ${secondaryAccent}, ${primaryAccent})`,
      transform: 'translateY(-2px) scale(1.03)',
      boxShadow: `6px 6px 14px ${shadowColorDark}, -6px -6px 14px ${shadowColorLight}`,
    },
    '&:active': {
        transform: 'translateY(1px) scale(0.99)',
        boxShadow: `inset 3px 3px 6px rgba(0,0,0,0.2), inset -3px -3px 6px rgba(255,255,255,0.1)`,
    }
  },
  productCard: {
    borderRadius: '20px',
    background: theme.palette.mode === 'dark' 
      ? `linear-gradient(145deg, #2d3748, #1a202c)`
      : `linear-gradient(145deg, #e6e9ef, ${baseBg})`,
    boxShadow: theme.palette.mode === 'dark'
      ? `8px 8px 16px rgba(0, 0, 0, 0.4), -8px -8px 16px rgba(45, 55, 72, 0.1)`
      : `8px 8px 16px ${shadowColorDark}, -8px -8px 16px ${shadowColorLight}`,
    transition: 'transform 0.3s cubic-bezier(.25,.8,.25,1), box-shadow 0.3s cubic-bezier(.25,.8,.25,1)',
    height: '100%',
    width: '250px',
    display: 'flex',
    flexDirection: 'column',
    '&:hover': {
      transform: 'translateY(-8px) scale(1.03)',
      boxShadow: theme.palette.mode === 'dark'
        ? `12px 12px 28px rgba(0, 0, 0, 0.5), -12px -12px 28px rgba(45, 55, 72, 0.15)`
        : `12px 12px 28px ${shadowColorDark}, -12px -12px 28px ${shadowColorLight}`,
    },
  },
  cardContent: {
    flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', p: theme.spacing(2.5)
  },
  dialog: {
    '& .MuiDialog-paper': {
      borderRadius: '20px',
      background: theme.palette.mode === 'dark' 
        ? `linear-gradient(145deg, #2d3748, #1a202c)` 
        : baseBg,
      boxShadow: theme.palette.mode === 'dark'
        ? `10px 10px 25px rgba(0, 0, 0, 0.4), -10px -10px 25px rgba(30, 41, 59, 0.1)`
        : `10px 10px 25px ${shadowColorDark}, -10px -10px 25px ${shadowColorLight}`,
      padding: theme.spacing(1),
    }
  },
  dialogTitle: {
    fontWeight: 'bold', color: primaryAccent, textAlign: 'center', pb: 1,
  },
  dialogContentText: {
    textAlign: 'center', color: theme.palette.text.secondary, p: 2,
  },
  dialogInput: {
    margin: theme.spacing(1.5, 0),
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      background: theme.palette.mode === 'dark' 
        ? 'rgba(45, 55, 72, 0.8)' 
        : baseBg,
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
        background: theme.palette.mode === 'dark' 
          ? 'rgba(55, 65, 81, 0.9)' 
          : '#e9ecf0',
        boxShadow: theme.palette.mode === 'dark'
          ? `inset 4px 4px 9px rgba(0, 0, 0, 0.6), inset -4px -4px 9px rgba(45, 55, 72, 0.2), 0 0 0 2px ${primaryAccent}40`
          : `inset 4px 4px 9px rgba(174, 174, 192, 0.35), inset -4px -4px 9px rgba(255, 255, 255, 1), 0 0 0 2px ${primaryAccent}40`,
      },
    },
    '& .MuiInputBase-input': {
      color: theme.palette.mode === 'dark' 
        ? theme.palette.text.primary 
        : theme.palette.text.primary,
    },
    '& .MuiInputLabel-root': {
      color: theme.palette.mode === 'dark' 
        ? theme.palette.text.secondary 
        : theme.palette.text.primary,
      '&.MuiInputLabel-shrink': {
        background: theme.palette.mode === 'dark' 
          ? 'rgba(45, 55, 72, 0.8)' 
          : baseBg,
        padding: '0 4px',
      }
    },
  },
  dialogActions: {
    padding: theme.spacing(2, 3),
    display: 'flex',
    justifyContent: 'space-around', // Space out buttons
  },
  dialogButton: { // General dialog button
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
  iconButton: {
    background: theme.palette.mode === 'dark' ? '#2d3748' : baseBg,
    borderRadius: '50%',
    padding: theme.spacing(0.8),
    boxShadow: theme.palette.mode === 'dark'
      ? `3px 3px 6px rgba(0, 0, 0, 0.4), -3px -3px 6px rgba(45, 55, 72, 0.1)`
      : `3px 3px 6px ${shadowColorDark}, -3px -3px 6px ${shadowColorLight}`,
    transition: 'all 0.2s ease',
    color: theme.palette.text.secondary,
    '&:hover': {
      background: theme.palette.mode === 'dark' ? '#374151' : baseBg,
      transform: 'scale(1.1)',
      color: primaryAccent,
      boxShadow: theme.palette.mode === 'dark'
        ? `4px 4px 8px rgba(0, 0, 0, 0.5), -4px -4px 8px rgba(45, 55, 72, 0.15)`
        : `4px 4px 8px ${shadowColorDark}, -4px -4px 8px ${shadowColorLight}`,
    },
    '&:active': {
      boxShadow: theme.palette.mode === 'dark'
        ? `inset 2px 2px 4px rgba(0, 0, 0, 0.4), inset -2px -2px 4px rgba(45, 55, 72, 0.1)`
        : `inset 2px 2px 4px ${shadowColorDark}, inset -2px -2px 4px ${shadowColorLight}`,
    }
  },
  searchField: {
    '& .MuiOutlinedInput-root': {
      borderRadius: '15px',
      background: theme.palette.mode === 'dark' ? '#2d3748' : baseBg,
      boxShadow: theme.palette.mode === 'dark'
        ? `inset 4px 4px 8px rgba(0, 0, 0, 0.4), inset -4px -4px 8px rgba(45, 55, 72, 0.1)`
        : `inset 4px 4px 8px ${shadowColorDark}, inset -4px -4px 8px ${shadowColorLight}`,
      '& fieldset': { border: 'none' },
      '&:hover': {
        boxShadow: theme.palette.mode === 'dark'
          ? `inset 5px 5px 10px rgba(0, 0, 0, 0.5), inset -5px -5px 10px rgba(45, 55, 72, 0.15)`
          : `inset 5px 5px 10px ${shadowColorDark}, inset -5px -5px 10px ${shadowColorLight}`,
      },
      '&.Mui-focused': {
        background: theme.palette.mode === 'dark' ? '#374151' : '#e9ecf0',
        boxShadow: theme.palette.mode === 'dark'
          ? `inset 5px 5px 10px rgba(0, 0, 0, 0.6), inset -5px -5px 10px rgba(45, 55, 72, 0.2), 0 0 0 2px ${primaryAccent}40`
          : `inset 5px 5px 10px ${shadowColorDark}, inset -5px -5px 10px ${shadowColorLight}, 0 0 0 2px ${primaryAccent}40`,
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
});

const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        delay: i * 0.05,
        duration: 0.4,
        ease: "easeOut",
      },
    }),
  };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true); // Start with loading true
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    sku: '',
    category: 'General', // Add default category
  });
  
  const toast = useToast();
  const theme = useTheme();
  const { format: formatCurrency } = useCurrency();
  const styles = neumorphicStyles(theme);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/products');
      setProducts(response.data);
    } catch (error) {
      toast.error(error.displayMessage || 'Error fetching products');
      setProducts([]); // Ensure products is an array on error
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddDialog = () => {
    setFormData({ name: '', description: '', price: '', stock_quantity: '', sku: '', category: 'General' });
    setIsAddDialogOpen(true);
  };
  
  const handleOpenEditDialog = (product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      stock_quantity: product.stock_quantity || '',
      sku: product.sku || '',
      category: product.category || 'General'
    });
    setIsEditDialogOpen(true);
  };

  const handleOpenDeleteDialog = (product) => {
    setSelectedProduct(product);
    setIsDeleteDialogOpen(true);
  };

  const closeDialogs = () => {
    setIsAddDialogOpen(false);
    setIsEditDialogOpen(false);
    setIsDeleteDialogOpen(false);
    setSelectedProduct(null);
  }

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddProduct = async () => {
    try {
      await axiosInstance.post('/products', formData);
      toast.success('Product added successfully');
      fetchProducts();
      closeDialogs();
    } catch (error) {
      toast.error(error.response?.data?.message || error.displayMessage || 'Error adding product');
    }
  };

  const handleEditProduct = async () => {
    if (!selectedProduct) return;
    try {
      await axiosInstance.put(`/products/${selectedProduct._id}`, formData);
      toast.success('Product updated successfully');
      fetchProducts();
      closeDialogs();
    } catch (error) {
      toast.error(error.response?.data?.message || error.displayMessage || 'Error updating product');
    }
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;
    try {
      await axiosInstance.delete(`/products/${selectedProduct._id}`);
      toast.success('Product deleted successfully');
      fetchProducts();
      closeDialogs();
    } catch (error)
 {
      toast.error(error.response?.data?.message || error.displayMessage || 'Error deleting product');
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.description && product.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (product.sku && product.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (product.category && product.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  return (
    <Box sx={styles.pageContainer}>
      <Box sx={styles.searchAndAddContainer}>
        <TextField
          variant="outlined"
          placeholder="Search products by name, SKU, category, or description..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: primaryAccent }} />
              </InputAdornment>
            ),
          }}
          sx={styles.searchInput}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAddDialog}
          sx={styles.addButton}
        >
          Add Product
        </Button>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
          <CircularProgress size={50} />
        </Box>
      ) : filteredProducts.length === 0 && !loading ? (
        <Typography variant="h6" color="text.secondary" align="center" sx={{mt: 5}}>
            No products found. Try a different search or add a new product!
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {filteredProducts.map((product, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product._id} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Card component={motion.div} custom={index} variants={cardVariants} initial="hidden" animate="visible" sx={styles.productCard}>
                <CardContent sx={styles.cardContent}>
                  <Box>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                      <Typography variant="h6" color={primaryAccent} fontWeight={700} noWrap title={product.name}>
                        {product.name}
                      </Typography>
                      {product.stock_quantity < 5 && (
                        <Tooltip title="Low stock!" arrow>
                          <Chip icon={<WarningIcon />} label={`${product.stock_quantity}`} color="warning" size="small" variant="outlined" sx={{fontWeight: 'bold'}}/>
                        </Tooltip>
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom sx={{minHeight: '40px', overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical"}}>
                      {product.description || "No description available."}
                    </Typography>
                    <Chip 
                      label={product.category || 'General'} 
                      size="small" 
                      variant="outlined" 
                      sx={{ 
                        fontSize: '0.7rem', 
                        height: '20px', 
                        color: primaryAccent, 
                        borderColor: primaryAccent,
                        mb: 1
                      }} 
                    />
                  </Box>
                  <Box>
                    <Box display="flex" alignItems="center" justifyContent="space-between" mt={2} mb={2}>
                      <Typography variant="h6" color={secondaryAccent} fontWeight="bold">
                        {formatCurrency(product.price || 0)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Stock: {product.stock_quantity} | SKU: {product.sku || 'N/A'}
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="flex-end" gap={1.5} mt={1}>
                      <Tooltip title="Edit Product">
                        <IconButton sx={styles.iconButton} onClick={() => handleOpenEditDialog(product)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Product">
                        <IconButton sx={{...styles.iconButton, '&:hover': {...styles.iconButton['&:hover'], color: theme.palette.error.main }}} onClick={() => handleOpenDeleteDialog(product)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isAddDialogOpen || isEditDialogOpen} onClose={closeDialogs} PaperProps={{ sx: styles.dialog['& .MuiDialog-paper'] }} fullWidth maxWidth="sm">
        <DialogTitle sx={styles.dialogTitle}>{isAddDialogOpen ? 'Add New Product' : 'Edit Product Details'}</DialogTitle>
        <DialogContent>
          <TextField name="name" label="Product Name" fullWidth value={formData.name} onChange={handleFormChange} sx={styles.dialogInput} />
          <TextField name="description" label="Description" fullWidth multiline rows={3} value={formData.description} onChange={handleFormChange} sx={styles.dialogInput} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField 
                name="price" 
                label="Price" 
                type="number" 
                fullWidth 
                value={formData.price} 
                onChange={handleFormChange} 
                sx={styles.dialogInput} 
                InputProps={{ startAdornment: <InputAdornment position="start">₵</InputAdornment>}}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField name="stock_quantity" label="Stock Quantity" type="number" fullWidth value={formData.stock_quantity} onChange={handleFormChange} sx={styles.dialogInput} />
            </Grid>
          </Grid>
          <TextField name="sku" label="SKU (Stock Keeping Unit)" fullWidth value={formData.sku} onChange={handleFormChange} sx={styles.dialogInput} />
          <FormControl fullWidth sx={styles.dialogInput}>
            <InputLabel id="category-label">Category</InputLabel>
            <Select
              labelId="category-label"
              id="category"
              name="category"
              value={formData.category}
              label="Category"
              onChange={handleFormChange}
            >
              <MenuItem value="General">General</MenuItem>
              <MenuItem value="Electronics">Electronics</MenuItem>
              <MenuItem value="Clothing">Clothing</MenuItem>
              <MenuItem value="Home & Garden">Home & Garden</MenuItem>
              <MenuItem value="Books">Books</MenuItem>
              <MenuItem value="Toys & Games">Toys & Games</MenuItem>
              <MenuItem value="Health & Beauty">Health & Beauty</MenuItem>
              <MenuItem value="Sports & Outdoors">Sports & Outdoors</MenuItem>
              <MenuItem value="Automotive">Automotive</MenuItem>
              <MenuItem value="Jewelry">Jewelry</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={styles.dialogActions}>
          <Button onClick={closeDialogs} sx={{ 
            ...styles.dialogButton, 
            color: theme.palette.text.secondary, 
            background: theme.palette.mode === 'dark' 
              ? 'rgba(45, 55, 72, 0.8)' 
              : baseBg,
            '&:hover': {
              ...styles.dialogButton['&:hover'],
              background: theme.palette.mode === 'dark' 
                ? 'rgba(55, 65, 81, 0.9)' 
                : '#e9ecf0',
            }
          }}>Cancel</Button>
          <Button onClick={isAddDialogOpen ? handleAddProduct : handleEditProduct} sx={{ ...styles.dialogButton, background: primaryAccent, color: '#fff', '&:hover': {...styles.dialogButton['&:hover'], background: secondaryAccent }}}>
            {isAddDialogOpen ? 'Add Product' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteDialogOpen} onClose={closeDialogs} PaperProps={{ sx: styles.dialog['& .MuiDialog-paper'] }} maxWidth="xs">
        <DialogTitle sx={{ ...styles.dialogTitle, color: theme.palette.error.main }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography sx={styles.dialogContentText}>
            Are you sure you want to delete the product: <b>{selectedProduct?.name}</b>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={styles.dialogActions}>
          <Button onClick={closeDialogs} sx={{ ...styles.dialogButton, color: theme.palette.text.secondary, background: baseBg }}>Cancel</Button>
          <Button onClick={handleDeleteProduct} sx={{ ...styles.dialogButton, background: theme.palette.error.main, color: '#fff', '&:hover': {...styles.dialogButton['&:hover'], background: theme.palette.error.dark }}}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}




