import React, { useState, forwardRef, useImperativeHandle, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
  Chip,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Close,
  Search,
  Inventory,
  Add,
} from '@mui/icons-material';
import JsBarcode from 'jsbarcode';
import { API_BASE_URL } from '../../api';

// Barcode Component
const BarcodeDisplay = ({ code }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current && code) {
      try {
        JsBarcode(canvasRef.current, code, {
          format: 'CODE128',
          width: 1.5,
          height: 40,
          displayValue: false,
          margin: 2,
        });
      } catch (error) {
        console.error('Error generating barcode:', error);
      }
    }
  }, [code]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
      <canvas ref={canvasRef} />
    </Box>
  );
};

const AddProductModal = forwardRef(({ open, onClose, onAddToCart }, ref) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [quantities, setQuantities] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch products when modal opens
  useEffect(() => {
    if (open) {
      fetchProducts();
    }
  }, [open]);

  // API fetch function
const fetchProducts = async () => {
  setLoading(true);
  setError(null);
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/common_api/stock_summary`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const result = await response.json();
      
      if (result.success && result.data) {
        const mappedProducts = result.data.map(item => ({
     item_id: item.item_id,
          product_name: item.product_name,
          product_code: item.product_code,
          barcode: item.product_code,
          price: parseFloat(item.price_one || item.price_two || item.price_three || 0),
          stock: parseFloat(item.current_qty || 0),
          stock_doc_id: item.stock_doc_id,
          branch_name: item.branch_name,
          has_batch: item.has_batch,
          status_name: item.status_name
        }));
        setProducts(mappedProducts);
      } else {
        setError('Failed to load products');
        setSnackbar({ open: true, message: 'Failed to load products', severity: 'error' });
      }
    } else {
      setError('Failed to fetch products');
      setSnackbar({ open: true, message: 'Failed to fetch products', severity: 'error' });
    }
  } catch (err) {
    console.error('Error fetching products:', err);
    setError('Error loading products');
    setSnackbar({ open: true, message: 'Error loading products. Please try again.', severity: 'error' });
  } finally {
    setLoading(false);
  }
};

// Expose searchAndAddProduct function to parent component
  useImperativeHandle(ref, () => ({
    searchAndAddProduct: (code) => {
      const searchTerm = code.trim();
      const product = products.find(
        p => p.product_code === searchTerm || 
             p.barcode === searchTerm
      );

      if (product) {
        onAddToCart(product, 1);
      } else {
        setSnackbar({ open: true, message: 'Product not found', severity: 'error' });
      }
    }
  }));
  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleQuantityChange = (productId, value) => {
    const qty = parseInt(value) || 1;
    setQuantities({
      ...quantities,
      [productId]: qty
    });
  };

  const handleAddProduct = (product) => {
    const quantity = quantities[product.product_id] || 1;
    if (quantity > 0) {
      onAddToCart(product, quantity);
      // Reset quantity to 1 after adding
      setQuantities({
        ...quantities,
        [product.product_id]: 1
      });
    }
  };

  const getQuantity = (productId) => {
    return quantities[productId] !== undefined ? quantities[productId] : 1;
  };
const filteredProducts = products.filter(product =>
    product.product_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.product_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.barcode?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '12px', height: '90vh' }
        }}
      >
        <DialogTitle sx={{ fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Inventory color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Add Products
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <Divider />

        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', height: 'calc(100% - 64px)' }}>
          <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0', bgcolor: '#fff' }}>
            <TextField
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="small"
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

   <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
            {loading ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography color="text.secondary" variant="h6">
                  Loading products...
                </Typography>
              </Box>
            ) : error ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography color="error" variant="h6" sx={{ mb: 2 }}>
                  {error}
                </Typography>
                <Button variant="contained" onClick={fetchProducts}>
                  Retry
                </Button>
              </Box>
            ) : filteredProducts.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Inventory sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
                <Typography color="text.secondary">
                  No products found
                </Typography>
              </Box>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: '12px' }}>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Code & Barcode</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Product Name</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Price</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Stock</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Quantity</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredProducts.map((product, index) => (
                      <TableRow
                        key={product.product_id}
                        sx={{
                          bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                          '&:hover': { bgcolor: '#f0f0f0' },
                        }}
                      >
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Typography sx={{ fontWeight: 600, fontSize: '0.875rem' }}>
                              {product.product_code}
                            </Typography>
                            <BarcodeDisplay code={product.barcode} />
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{product.product_name}</TableCell>
                        <TableCell sx={{ fontWeight: 700, color: '#2e7d32' }}>₹{product.price}</TableCell>
                        <TableCell>
                          <Chip 
                            label={product.stock} 
                            size="small" 
                            color={product.stock > 20 ? 'success' : 'warning'}
                            sx={{ fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            type="number"
                            size="small"
                            value={getQuantity(product.product_id)}
                            onChange={(e) => handleQuantityChange(product.product_id, e.target.value)}
                            sx={{
                              width: '80px',
                              '& input': {
                                textAlign: 'center',
                              }
                            }}
                            inputProps={{
                              min: 1,
                              max: product.stock
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<Add />}
                            onClick={() => handleAddProduct(product)}
                            sx={{
                              textTransform: 'none',
                              fontSize: '0.75rem',
                              px: 2,
                            }}
                          >
                            Add
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ borderRadius: '8px' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
});

export default AddProductModal;