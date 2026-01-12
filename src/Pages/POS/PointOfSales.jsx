import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  Badge,
  Divider,
  Alert,
  Snackbar,
  Paper,
  Tooltip,
  InputAdornment,
  List,
  ListItem,
  ClickAwayListener,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import PaymentModal from './PaymentModal';
import RecentOrdersModal from './RecentOrdersModal';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import {
  Delete,
  Fullscreen,
  FullscreenExit,
  Receipt,
  Search,
  Add,
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '../../api';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    background: {
      default: '#f8f9fa',
      paper: '#FFFFFF',
    },
  },
});

export default function POS() {
  const [cart, setCart] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cartSearchQuery, setCartSearchQuery] = useState('');
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');
  const headerSearchRef = useRef(null);
  const [searchParams] = useSearchParams();
  const [isEditMode, setIsEditMode] = useState(false);
  const [editSaleData, setEditSaleData] = useState(null);
  const [loadingSaleData, setLoadingSaleData] = useState(false);
  const [confirmClearDialog, setConfirmClearDialog] = useState(false);
  const [openProductList, setOpenProductList] = useState(false);
  const [listSearchQuery, setListSearchQuery] = useState('');
  const [activeProductIndex, setActiveProductIndex] = useState(-1);


  // NEW STATES FOR DROPDOWN
  const [allProducts, setAllProducts] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const searchBoxRef = useRef(null);

  // Fetch all products on mount
  useEffect(() => {
    fetchAllProducts();
  }, []);

  const fetchAllProducts = async () => {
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
            status_name: item.status_name,
            batch_id: item.has_batch === "1" ? null : 1,
          }));
          setAllProducts(mappedProducts);
        }
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  // Handle search input change
  const handleHeaderSearchChange = (e) => {
    const value = e.target.value;
    setHeaderSearchQuery(value);

    if (openProductList) {
      // When product list is open, update list search
      setListSearchQuery(value);
      setActiveProductIndex(-1);
    } else {
      // When product list is closed, show dropdown for scanning
      if (value.trim()) {
        const matches = allProducts.filter(p =>
          p.product_name.toLowerCase().includes(value.toLowerCase())
        );
        setFilteredProducts(matches);
        setShowDropdown(matches.length > 0);
      } else {
        setShowDropdown(false);
        setFilteredProducts([]);
      }
    }
  };
  // ADD THIS FUNCTION HERE:
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter' && headerSearchQuery.trim()) {
      if (openProductList) {
        // When list is open, use keyboard navigation logic
        handleProductListKeyDown(e);
      } else {
        // Original scanning logic
        const searchTerm = headerSearchQuery.trim();

        const productByCode = allProducts.find(
          p => p.product_code === searchTerm || p.barcode === searchTerm
        );

        if (productByCode) {
          handleAddToCart(productByCode, 1);
          setHeaderSearchQuery('');
          setShowDropdown(false);
          setFilteredProducts([]);
        } else {
          if (filteredProducts.length === 0) {
            showSnackbar('Product not found', 'error');
          }
        }
      }
    }
  };

  <TextField
    size="small"
    placeholder="Search product..."
    value={listSearchQuery}
    onChange={(e) => {
      setListSearchQuery(e.target.value);
      setActiveProductIndex(-1);
    }}
    onKeyDown={(e) => handleProductListKeyDown(e)}
    InputProps={{
      startAdornment: (
        <InputAdornment position="start">
          <Search />
        </InputAdornment>
      ),
    }}
    sx={{ flex: 1 }}
  />
  // Add product from dropdown
  const handleAddFromDropdown = (product) => {
    handleAddToCart(product, 1);
    setHeaderSearchQuery('');
    setShowDropdown(false);
    setFilteredProducts([]);
    headerSearchRef.current?.focus();
  };

  // Global Enter key handler
  useEffect(() => {
    const handleGlobalEnter = (e) => {
      if (e.key === 'Enter') {
        if (document.activeElement !== headerSearchRef.current) {
          headerSearchRef.current?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalEnter);
    return () => {
      window.removeEventListener('keydown', handleGlobalEnter);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    const saleId = searchParams.get('edit');

    if (saleId) {
      setIsEditMode(true);
      fetchSaleData(saleId);
    }
  }, []);

  const fetchSaleData = async (saleId) => {
    setLoadingSaleData(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/pos/list_by_id/${saleId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setEditSaleData(result.data);

          const cartItems = result.data.sales_items.map(item => ({
            product_id: item.item_id,
            product_name: item.product_name || `Item ${item.item_id}`,
            price: parseFloat(item.rate),
            quantity: parseFloat(item.qty),
            batch_id: item.batch_id,
          }));

          setCart(cartItems);
          showSnackbar('Sale loaded for editing', 'info');
        }
      } else {
        showSnackbar('Failed to load sale data', 'error');
      }
    } catch (error) {
      console.error('Error fetching sale data:', error);
      showSnackbar('Error loading sale data', 'error');
    } finally {
      setLoadingSaleData(false);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddToCart = (product, quantity = 1) => {
    const existingItem = cart.find(item => item.product_id === product.item_id);

    if (existingItem) {
      setCart(cart.map(item =>
        item.product_id === product.item_id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      setCart([...cart, {
        product_id: product.item_id,
        product_name: product.product_name,
        price: parseFloat(product.price),
        quantity: quantity,
        batch_id: product.batch_id || 1,
      }]);
    }
    showSnackbar(`${product.product_name} added to cart`, 'success');
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      showSnackbar('Quantity must be at least 1. Use delete button to remove item.', 'warning');
      return;
    }
    setCart(cart.map(item =>
      item.product_id === productId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const handleRemoveFromCart = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
    showSnackbar('Item removed from cart', 'info');
  };

  const handleClearCart = () => {
    setConfirmClearDialog(true);
  };

  const confirmClearCart = () => {
    setCart([]);
    setConfirmClearDialog(false);
    showSnackbar('Cart cleared', 'info');
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  const handlePaymentSuccess = (orderData) => {
    const newOrder = {
      order_id: `ORD${String(recentOrders.length + 1).padStart(3, '0')}`,
      total: total,
      items: cart.length,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      customer_name: orderData.customerName,
      cart_items: [...cart],
    };
    setRecentOrders([newOrder, ...recentOrders]);
    setCart([]);
  };

  const filteredCart = cart.filter(item =>
    item.product_name.toLowerCase().includes(cartSearchQuery.toLowerCase()) ||
    item.product_id.toString().includes(cartSearchQuery)
  );
  const handleProductListKeyDown = (e) => {
    const visibleProducts = allProducts.filter(p =>
      !listSearchQuery.trim()
        ? true
        : p.product_name
          ?.toLowerCase()
          .includes(listSearchQuery.trim().toLowerCase())
    );

    if (!visibleProducts.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveProductIndex(prev =>
        prev < visibleProducts.length - 1 ? prev + 1 : 0
      );
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveProductIndex(prev =>
        prev > 0 ? prev - 1 : visibleProducts.length - 1
      );
    }

    if (e.key === 'Enter' && activeProductIndex >= 0) {
      e.preventDefault();
      handleAddToCart(visibleProducts[activeProductIndex], 1);
      showSnackbar(`${visibleProducts[activeProductIndex].product_name} added`, 'success');
    }
  };
  useEffect(() => {
    if (openProductList) {
      // When list opens, sync the search query
      setListSearchQuery(headerSearchQuery);
    } else {
      // When list closes, clear both searches
      setHeaderSearchQuery('');
      setListSearchQuery('');
      setShowDropdown(false);
    }
  }, [openProductList]);
  return (
    <ThemeProvider theme={lightTheme}>
      <Box
        sx={{
          display: 'flex',
          height: '100vh',
          bgcolor: 'background.default',
          ...(isFullscreen && {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            margin: 0,
            width: '100vw',
          }),
        }}
      >
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header - HIDE only when payment success screen shows */}
          {!(paymentModalOpen && paymentSuccess) && (
            <Box sx={{ p: 2, bgcolor: '#fff', borderBottom: '1px solid #e0e0e0' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

                {/* BACK BUTTON - ALWAYS VISIBLE */}
                <Tooltip title="Back">
                  <IconButton
                    onClick={() => window.history.back()}
                    sx={{
                      bgcolor: '#e3f2fd',
                      color: '#1976d2',
                      '&:hover': {
                        bgcolor: '#bbdefb',
                      },
                    }}
                  >
                    <ArrowBackIcon />
                  </IconButton>
                </Tooltip>


            {/* LEFT SIDE: Title */}
<Box>
  <Typography variant="h5" sx={{ fontWeight: 600 }}>
    {isEditMode ? 'Edit Sale' : 'Point of Sale'}
  </Typography>
  {isEditMode && editSaleData && (
    <Typography variant="body2" color="text.secondary">
      Invoice: {editSaleData.invoice_no} | Date:{' '}
      {new Date(editSaleData.invoice_date).toLocaleDateString()}
    </Typography>
  )}
</Box>

{/* Recent Orders Icon Button */}
<Tooltip title="Recent Orders">
  <IconButton
    onClick={() => setOrdersModalOpen(true)}
    sx={{
      bgcolor: '#027db6ff',
      color: '#fff',
      '&:hover': { bgcolor: '#0288d1' },
    }}
  >
    <Badge badgeContent={recentOrders.length} color="error">
      <Receipt />
    </Badge>
  </IconButton>
</Tooltip>

{/* SPACER - Push to center */}
<Box sx={{ flex: 0.3 }} />

{/* Total Amount Display - CENTER with LARGER font */}
<Box sx={{
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  px: 2,
  py: 0.75,
  bgcolor: '#ffebee',
  borderRadius: '8px',
  border: '2px solid #ef5350'
}}>
  <Typography variant="h5" sx={{ fontWeight: 700, fontSize: '1.5rem' }}>
    Total:
  </Typography>
  <Typography variant="h4" sx={{ fontWeight: 800, color: '#c62828', fontSize: '2rem' }}>
    ₹{total.toFixed(2)}
  </Typography>
</Box>

{/* PUSH TO RIGHT */}
<Box sx={{ flex: 1 }} />
                {/* RIGHT SIDE: Search Box */}
                <Box sx={{ position: 'relative' }} ref={searchBoxRef}>
                  <TextField
                    inputRef={headerSearchRef}
                    placeholder={openProductList ? "Search product..." : "Scan code or type product name..."}
                    value={headerSearchQuery}
                    onChange={handleHeaderSearchChange}
                    onKeyPress={handleSearchKeyPress}
                    size="small"
                    sx={{
                      width: 400,
                      '& .MuiOutlinedInput-root': {
                        bgcolor: '#f5f5f5',
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Button
                    variant="outlined"
                    size="medium"
                    onClick={() => setOpenProductList(!openProductList)}
                    sx={{
                      ml: 1.5,
                      height: 40,
                      textTransform: 'none',
                      fontWeight: 600,
                    }}
                  >
                    {openProductList ? 'Scan' : 'List'}
                  </Button>


                  {/* DROPDOWN LIST */}
                  {showDropdown && (
                    <ClickAwayListener onClickAway={() => setShowDropdown(false)}>
                      <Paper
                        sx={{
                          position: 'absolute',
                          top: '100%',
                          right: 0,
                          width: 400,
                          maxHeight: 300,
                          overflowY: 'auto',
                          zIndex: 1300,
                          mt: 0.5,
                          boxShadow: 3,
                        }}
                      >
                        <List sx={{ p: 0 }}>
                          {filteredProducts.map((product) => (
                            <ListItem
                              key={product.item_id}
                              button
                              onClick={() => handleAddFromDropdown(product)}
                              sx={{
                                borderBottom: '1px solid #e0e0e0',
                                '&:hover': { bgcolor: '#f5f5f5' },
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <Box sx={{ flex: 1 }}>
                                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                                  {product.product_name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Code: {product.product_code} | Stock: {product.stock}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body1" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                                  ₹{product.price.toFixed(2)}
                                </Typography>
                                <IconButton size="small" color="primary">
                                  <Add />
                                </IconButton>
                              </Box>
                            </ListItem>
                          ))}
                        </List>
                      </Paper>
                    </ClickAwayListener>
                  )}
                </Box>

                {/* Fullscreen Icon */}
                <Tooltip title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
                  <IconButton onClick={toggleFullscreen} color="primary">
                    {isFullscreen ? <FullscreenExit /> : <Fullscreen />}
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          )}
          <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

            {/* Cart Items Section - HIDE when payment modal is open */}
            {!(paymentModalOpen && paymentSuccess) && (
              <Box
                sx={{
                  width: '50%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRight: '1px solid #e0e0e0',
                  flexShrink: 0,
                }}
              >
                {/* Cart Items List - ALWAYS SHOW TABLE HEADERS */}
                <Box sx={{ flex: 1, p: 2, overflowY: 'auto' }}>
                  {/* Cart Header with Search - MOVED INSIDE */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Cart Items
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                      {/* Search Cart Items */}
                      <TextField
                        placeholder="Search cart items..."
                        value={cartSearchQuery}
                        onChange={(e) => setCartSearchQuery(e.target.value)}
                        size="small"
                        sx={{ width: '250px' }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Search />
                            </InputAdornment>
                          ),
                        }}
                      />

                      {/* Clear Cart Button */}
                      {cart.length > 0 && (
                        <Button
                          size="large"
                          color="error"
                          onClick={handleClearCart}
                          sx={{ textTransform: 'none' }}
                        >
                          Clear All
                        </Button>
                      )}
                    </Box>
                  </Box>
                  <Box sx={{
                    border: '1px solid #e0e0e0',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    bgcolor: '#fff'
                  }}>
                    {/* Table Header - ALWAYS VISIBLE */}
                    <Box sx={{
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr 0.8fr 1fr 0.5fr',
                      gap: 1,
                      p: 1.5,
                      bgcolor: '#f5f5f5',
                      borderBottom: '2px solid #e0e0e0',
                      fontWeight: 700,
                    }}>
                      <Typography variant="body1" sx={{ fontWeight: 700 }}>
                        Item Name
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 700, textAlign: 'right' }}>
                        Price
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 700, textAlign: 'center' }}>
                        Qty
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 700, textAlign: 'right' }}>
                        Amount
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 700, textAlign: 'center' }}>
                      </Typography>
                    </Box>

                    {/* Table Body */}
                    {cart.length === 0 ? (
                      <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Typography color="text.secondary" variant="body1">
                          No items in cart. Scan or search to add products.
                        </Typography>
                      </Box>
                    ) : filteredCart.length === 0 ? (
                      <Box sx={{ textAlign: 'center', py: 8 }}>
                        <Search sx={{ fontSize: 60, color: '#ccc', mb: 2 }} />
                        <Typography color="text.secondary" variant="h6">
                          No items found
                        </Typography>
                      </Box>
                    ) : (
                      filteredCart.map((item) => (
                        <Box
                          key={item.product_id}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: '2fr 1fr 0.8fr 1fr 0.5fr',
                            gap: 1,
                            alignItems: 'center',
                            p: 1.5,
                            borderBottom: '1px solid #e0e0e0',
                            '&:hover': {
                              bgcolor: '#f9f9f9',
                            },
                            '&:last-child': {
                              borderBottom: 'none',
                            },
                            transition: 'all 0.2s',
                          }}
                        >
                          <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '1rem' }}>
                            {item.product_name}
                          </Typography>

                          <Typography variant="body1" sx={{ textAlign: 'right', fontSize: '1rem' }}>
                            ₹{item.price.toFixed(2)}
                          </Typography>

                          <TextField
                            value={item.quantity}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              if (!isNaN(val)) {
                                handleUpdateQuantity(item.product_id, val);
                              }
                            }}
                            type="number"
                            size="small"
                            sx={{
                              width: '70px',
                              margin: 'auto',
                              '& input': {
                                textAlign: 'center',
                                padding: '6px',
                                fontWeight: 600,
                                fontSize: '1rem',
                              }
                            }}
                            inputProps={{
                              min: 1,
                              style: { textAlign: 'center' }
                            }}
                          />

                          <Typography variant="h6" sx={{ fontWeight: 700, color: '#2e7d32', textAlign: 'right', fontSize: '1.1rem' }}>
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </Typography>

                          <IconButton
                            size="medium"
                            color="error"
                            onClick={() => handleRemoveFromCart(item.product_id)}
                            sx={{ margin: 'auto' }}
                          >
                            <Delete />
                          </IconButton>
                        </Box>
                      ))
                    )}
                  </Box>
                </Box>

                {/* Payment & Cancel Buttons - Bottom of Cart */}
                {cart.length > 0 && (
                  <Box sx={{
                    p: 2,
                    borderTop: '1px solid #e0e0e0',
                    bgcolor: '#fff',
                    display: 'flex',
                    gap: 2,
                    justifyContent: 'flex-end'
                  }}>
                    <Button
                      variant="outlined"
                      size="large"
                      color="error"
                   onClick={() => window.location.reload()} 
                      sx={{
                        textTransform: 'none',
                        py: 1.5,
                        px: 3,
                        fontSize: '1rem',
                        fontWeight: 600,
                        border: '2px solid #d32f2f',
                        '&:hover': {
                          border: '2px solid #c62828',
                          bgcolor: '#ffebee',
                        },
                      }}
                    >
                      Cancel Order
                    </Button>

                    <Button
                      variant="contained"
                      size="large"
                      onClick={() => setPaymentModalOpen(true)}
                      disabled={loadingSaleData}
                      sx={{
                        textTransform: 'none',
                        py: 1.5,
                        px: 3,
                        fontSize: '1rem',
                        fontWeight: 600,
                        bgcolor: '#d32f2f',
                        border: '2px solid #d32f2f',
                        '&:hover': {
                          bgcolor: '#c62828',
                          border: '2px solid #c62828',
                        },
                        '&:disabled': {
                          bgcolor: '#e0e0e0',
                          border: '2px solid #e0e0e0',
                        },
                      }}
                    >
                      {isEditMode ? 'Update Sale' : 'Proceed to Payment'}
                    </Button>
                  </Box>
                )}
              </Box>
            )}
            <Box
              sx={{
                flex: 1,
                width: (paymentModalOpen && !paymentSuccess) ? '50%' : paymentSuccess ? '100%' : '50%',
                borderRight: (openProductList || (paymentModalOpen && !paymentSuccess)) ? '1px solid #e0e0e0' : 'none',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: '#fff',
              }}
            >
              {paymentModalOpen ? (
                <PaymentModal
                  open={paymentModalOpen}
                  onClose={(isSuccess, orderData) => {
                    setPaymentModalOpen(false);
                    setPaymentSuccess(false);
                    if (isSuccess && orderData) {
                      handlePaymentSuccess(orderData);

                      if (isEditMode) {
                        setTimeout(() => {
                          window.location.href = '/sales-list';
                        }, 2000);
                      }
                    }
                  }}
                  cartItems={cart}
                  subtotal={subtotal}
                  tax={tax}
                  total={total}
                  isEditMode={isEditMode}
                  editSaleData={editSaleData}
                  isFullscreen={true}
                  onPaymentSuccess={() => setPaymentSuccess(true)}
                />
              ) : openProductList ? (
                <>
                  {/* Product List code stays the same */}
                  <Box sx={{ flex: 1, overflowY: 'auto' }}>
                    {allProducts
                      .filter(p => {
                        if (!listSearchQuery.trim()) return true;
                        return p.product_name
                          ?.toLowerCase()
                          .includes(listSearchQuery.trim().toLowerCase());
                      })
                      .map((product, index) => (
                        <Box
                          key={product.item_id}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: '1fr auto auto',
                            alignItems: 'center',
                            gap: 2,
                            px: 2,
                            py: 1.5,
                            borderBottom: '1px solid #eee',
                            bgcolor: index === activeProductIndex ? '#e3f2fd' : 'transparent',
                            '&:hover': { bgcolor: '#f9f9f9' },
                          }}
                        >
                          <Box>
                            <Typography sx={{ fontWeight: 600 }}>
                              {product.product_name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Code: {product.product_code}
                            </Typography>
                          </Box>

                          <Typography sx={{ fontWeight: 700, color: '#2e7d32' }}>
                            ₹{product.price.toFixed(2)}
                          </Typography>

                          <IconButton
                            color="primary"
                            onClick={() => handleAddToCart(product, 1)}
                          >
                            <Add />
                          </IconButton>
                        </Box>
                      ))}
                  </Box>
                </>
              ) : null}
            </Box>

          </Box>
        </Box>


        <RecentOrdersModal
          open={ordersModalOpen}
          onClose={() => setOrdersModalOpen(false)}
          orders={recentOrders}
        />

        {/* Clear Cart Confirmation Dialog */}
        <Dialog open={confirmClearDialog} onClose={() => setConfirmClearDialog(false)}>
          <DialogTitle>Clear Cart?</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to clear all items from the cart?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmClearDialog(false)}>Cancel</Button>
            <Button onClick={confirmClearCart} color="error" variant="contained">
              Clear Cart
            </Button>
          </DialogActions>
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
      </Box>
    </ThemeProvider>
  );
}