import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Drawer,
  Alert,
  Snackbar,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Chip,
  IconButton,
  FormControlLabel,
  Switch,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  InputAdornment,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Close,
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import dayjs from 'dayjs';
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

export default function ProductPriceListMaster() {
  const [productPriceLists, setProductPriceLists] = useState([]);
  const [branches, setBranches] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [newlyAddedItems, setNewlyAddedItems] = useState([]);
  const [currentProductPriceList, setCurrentProductPriceList] = useState({
    id: null,
    branch_id: '',
    price_list_id: '',
    product_id: '',
    price1: '',
    price2: '',
    price3: '',
    mrp: '',
    discount_type: 'PERCENT',
    discount: '',
    is_active: 1,
    effective_from: null,
    effective_to: null,
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, productPriceListId: null, productName: '' });
  const [openFromDialog, setOpenFromDialog] = useState(false);
  const [openToDialog, setOpenToDialog] = useState(false);
  const [showFormTable, setShowFormTable] = useState(false);
  // Fetch branches
  const fetchBranches = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/branch/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        setBranches(Array.isArray(data) ? data : (data.branches || data.data || []));
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  // Fetch price lists
  const fetchPriceLists = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/price_list/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        setPriceLists(Array.isArray(data) ? data : (data.price_lists || data.data || []));
      }
    } catch (error) {
      console.error('Error fetching price lists:', error);
    }
  };

  // Fetch products
  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/product/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        setProducts(Array.isArray(data) ? data : (data.products || data.data || []));
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // Fetch all product price lists
  const fetchProductPriceLists = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/product_price_list/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setProductPriceLists(data);
        } else if (data.product_price_lists && Array.isArray(data.product_price_lists)) {
          setProductPriceLists(data.product_price_lists);
        } else if (data.data && Array.isArray(data.data)) {
          setProductPriceLists(data.data);
        } else {
          setProductPriceLists([]);
        }
      } else {
        setProductPriceLists([]);
        showSnackbar('Failed to fetch product price lists', 'error');
      }
    } catch (error) {
      console.error('Error fetching product price lists:', error);
      setProductPriceLists([]);
      showSnackbar('Error loading product price lists', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
    fetchPriceLists();
    fetchProducts();
    fetchProductPriceLists();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddProductPriceList = () => {
    setCurrentProductPriceList({
      id: null,
      branch_id: '',
      price_list_id: '',
      product_id: '',
      price1: '',
      price2: '',
      price3: '',
      mrp: '',
      discount_type: 'PERCENT',
      discount: '',
      is_active: 1,
      effective_from: null,
      effective_to: null,
    });
    setEditMode(false);
    setOpenDrawer(true);
    setShowFormTable(false);
    setNewlyAddedItems([]);
  };
  const handleEditProductPriceList = async (productPriceList) => {
    try {
      const token = localStorage.getItem('token');
      const productPriceListId = productPriceList.price_id || productPriceList.product_price_list_id || productPriceList.id;
      const response = await fetch(`${API_BASE_URL}/api/product_price_list/list_by_id/${productPriceListId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentProductPriceList({
          id: productPriceListId,
          branch_id: data.branch_id || productPriceList.branch_id,
          price_list_id: data.price_list_id || productPriceList.price_list_id,
          product_id: data.product_id || productPriceList.product_id,
          price1: data.price1 || productPriceList.price1 || '',
          price2: data.price2 || productPriceList.price2 || '',
          price3: data.price3 || productPriceList.price3 || '',
          mrp: data.mrp || productPriceList.mrp,
          discount_type: data.discount_type || productPriceList.discount_type || 'PERCENT',
          discount: data.discount || productPriceList.discount || '',
          is_active: data.is_active !== undefined ? data.is_active : productPriceList.is_active,
          effective_from: data.effective_from ? dayjs(data.effective_from) : (productPriceList.effective_from ? dayjs(productPriceList.effective_from) : null),
          effective_to: data.effective_to ? dayjs(data.effective_to) : (productPriceList.effective_to ? dayjs(productPriceList.effective_to) : null),
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch product price list details', 'error');
      }
    } catch (error) {
      console.error('Error fetching product price list:', error);
      showSnackbar('Error loading product price list details', 'error');
    }
  };

  const handleDeleteClick = (productPriceList) => {
    const productPriceListId = productPriceList.price_id || productPriceList.product_price_list_id || productPriceList.id;
    const productName = productPriceList.product_name || 'this product price';
    setDeleteDialog({ open: true, productPriceListId: productPriceListId, productName: productName });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, productPriceListId: null, productName: '' });
  };

  const handleDeleteProductPriceList = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/product_price_list/delete/${deleteDialog.productPriceListId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        showSnackbar('Product price list deleted successfully', 'success');
        fetchProductPriceLists();
      } else {
        showSnackbar('Failed to delete product price list', 'error');
      }
    } catch (error) {
      console.error('Error deleting product price list:', error);
      showSnackbar('Error deleting product price list', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentProductPriceList.branch_id) {
      showSnackbar('Branch is required', 'error');
      return;
    }
    if (!currentProductPriceList.price_list_id) {
      showSnackbar('Price list is required', 'error');
      return;
    }
    if (!currentProductPriceList.product_id) {
      showSnackbar('Product is required', 'error');
      return;
    }
    if (!currentProductPriceList.price1) {
      showSnackbar('Price 1 is required', 'error');
      return;
    }
    if (!currentProductPriceList.mrp) {
      showSnackbar('MRP is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode
        ? `${API_BASE_URL}/api/product_price_list/update/${currentProductPriceList.id}`
        : `${API_BASE_URL}/api/product_price_list/add`;

      const method = editMode ? 'PUT' : 'POST';

      const payload = {
        branch_id: parseInt(currentProductPriceList.branch_id),
        price_list_id: parseInt(currentProductPriceList.price_list_id),
        product_id: parseInt(currentProductPriceList.product_id),
        mrp: parseFloat(currentProductPriceList.mrp),
        price_one: parseFloat(currentProductPriceList.price1),
        price_two: currentProductPriceList.price2 ? parseFloat(currentProductPriceList.price2) : null,
        price_three: currentProductPriceList.price3 ? parseFloat(currentProductPriceList.price3) : null,
        // discount_type: currentProductPriceList.discount_type,
        // discount: currentProductPriceList.discount ? parseFloat(currentProductPriceList.discount) : 0,
        is_active: currentProductPriceList.is_active,
        // effective_from: currentProductPriceList.effective_from ? dayjs(currentProductPriceList.effective_from).format('YYYY-MM-DD HH:mm:ss') : '',
        // effective_to: currentProductPriceList.effective_to ? dayjs(currentProductPriceList.effective_to).format('YYYY-MM-DD HH:mm:ss') : '',
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        showSnackbar(
          editMode ? 'Product price list updated successfully' : 'Product price list added successfully',
          'success'
        );

        // Get the response data to add to newly added items
        const responseData = await response.json();

        if (!editMode) {
          // Only add to newly added items if it's a new addition (not edit)
          const newItem = {
            ...currentProductPriceList,
            price_id: responseData.id || responseData.price_id || Date.now(), // Use API returned ID or timestamp
            product_price_list_id: responseData.id || responseData.price_id || Date.now(),
          };
          setNewlyAddedItems(prev => [...prev, newItem]);
        } else {
          // If editing, update the item in newly added items list
          setNewlyAddedItems(prev => prev.map(item =>
            (item.price_id === currentProductPriceList.id ||
              item.product_price_list_id === currentProductPriceList.id)
              ? { ...currentProductPriceList }
              : item
          ));
        }

        fetchProductPriceLists(); // Refresh main list
        setShowFormTable(true);
        setCurrentProductPriceList({
          id: null,
          branch_id: '',
          price_list_id: '',
          product_id: '',
          price1: '',
          price2: '',
          price3: '',
          mrp: '',
          discount_type: 'PERCENT',
          discount: '',
          is_active: 1,
          effective_from: null,
          effective_to: null,
        });
        setEditMode(false);

      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting product price list:', error);
      showSnackbar('Error saving product price list', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getBranchName = (branchId) => {
    const branch = branches.find(b => (b.branch_id || b.id) === branchId);
    return branch ? branch.branch_name : '-';
  };

  const getPriceListName = (priceListId) => {
    const priceList = priceLists.find(p => (p.price_list_id || p.id) === priceListId);
    return priceList ? priceList.price_list_name : '-';
  };

  const getProductName = (productId) => {
    const product = products.find(p => (p.product_id || p.id) === productId);
    return product ? product.product_name : '-';
  };

  const filteredProductPriceLists = Array.isArray(productPriceLists)
    ? productPriceLists.filter((item) => {
      const productName = getProductName(item.product_id);
      const branchName = getBranchName(item.branch_id);
      const priceListName = getPriceListName(item.price_list_id);

      return productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        branchName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        priceListName?.toLowerCase().includes(searchQuery.toLowerCase());
    })
    : [];

  return (
    <ThemeProvider theme={lightTheme}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: 'background.default', minHeight: '100vh' }}>
          {/* Header */}
          <Box sx={{ mb: 3 }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 600,
                mb: { xs: 2, sm: 3 },
                color: '#1a1a1a',
                textAlign: 'left',
                fontSize: { xs: '1.25rem', sm: '1.5rem' }
              }}
            >
              Product Price List Master
            </Typography>
            {!openDrawer && (
              <Box sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2
              }}>
                <TextField
                  placeholder="Search product price lists..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="small"
                  sx={{
                    width: { xs: '100%', sm: 300 },
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    }
                  }}
                />
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleAddProductPriceList}
                  size="medium"
                  sx={{
                    textTransform: 'none',
                    px: 2.5,
                    py: 0.75,
                    fontSize: '0.875rem',
                  }}
                >
                  Add Product Price
                </Button>
              </Box>
            )}
          </Box>
          {/* Table */}
          {!openDrawer && (loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : filteredProductPriceLists.length === 0 ? (
            <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
              <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                {searchQuery ? 'No product price lists found matching your search' : 'No product price lists available. Click "Add Product Price" to create one.'}
              </Typography>
            </Paper>
          ) : (
            <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Branch</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price List</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Product</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>MRP</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price 1</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price 2</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price 3</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProductPriceLists.map((item, index) => (
                    <TableRow
                      key={item.price_id || item.product_price_list_id || item.id}
                      sx={{
                        bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                        '&:hover': { bgcolor: '#f0f0f0' },
                        transition: 'background-color 0.2s'
                      }}
                    >
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{getBranchName(item.branch_id)}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{getPriceListName(item.price_list_id)}</TableCell>
                      <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{getProductName(item.product_id)}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>₹{parseFloat(item.mrp).toFixed(2)}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600, color: '#2e7d32' }}>₹{item.price1 ? parseFloat(item.price1).toFixed(2) : '0.00'}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600, color: '#2e7d32' }}>₹{item.price2 ? parseFloat(item.price2).toFixed(2) : '-'}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600, color: '#2e7d32' }}>₹{item.price3 ? parseFloat(item.price3).toFixed(2) : '-'}</TableCell>

                      <TableCell>
                        <Chip
                          label={item.is_active === 1 ? 'Active' : 'Inactive'}
                          size="small"
                          sx={{
                            bgcolor: item.is_active === 1 ? '#e8f5e9' : '#ffebee',
                            color: item.is_active === 1 ? '#2e7d32' : '#c62828',
                            fontWeight: 500,
                            fontSize: { xs: '0.7rem', sm: '0.75rem' },
                            height: { xs: '20px', sm: '24px' }
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Edit fontSize="small" />}
                            onClick={() => handleEditProductPriceList(item)}
                            sx={{
                              textTransform: 'none',
                              color: '#1976d2',
                              borderColor: '#1976d2',
                              fontSize: { xs: '0.7rem', sm: '0.75rem' },
                              px: { xs: 1, sm: 1.5 },
                              py: 0.5,
                              '&:hover': {
                                bgcolor: '#e3f2fd',
                                borderColor: '#1976d2',
                              }
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Delete fontSize="small" />}
                            onClick={() => handleDeleteClick(item)}
                            sx={{
                              textTransform: 'none',
                              color: '#d32f2f',
                              borderColor: '#d32f2f',
                              fontSize: { xs: '0.7rem', sm: '0.75rem' },
                              px: { xs: 1, sm: 1.5 },
                              py: 0.5,
                              '&:hover': {
                                bgcolor: '#ffebee',
                                borderColor: '#d32f2f',
                              }
                            }}
                          >
                            Delete
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ))}

          {/* Form Section */}
          {openDrawer && (
            <Paper sx={{ width: '100%', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <Box sx={{ p: 3 }}>
                {/* Form Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, pb: 2, borderBottom: '1px solid #e0e0e0' }}>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {editMode ? 'Edit Product Price' : 'Add New Product Price'}
                  </Typography>
                  <IconButton onClick={() => setOpenDrawer(false)} size="small">
                    <Close />
                  </IconButton>
                </Box>

                {/* Form Content */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
                  <FormControl fullWidth size="small" required>
                    <InputLabel>Branch</InputLabel>
                    <Select
                      value={currentProductPriceList.branch_id}
                      onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, branch_id: e.target.value })}
                      label="Branch"
                      sx={{ borderRadius: '8px' }}
                    >
                      {branches.map((branch) => (
                        <MenuItem key={branch.branch_id || branch.id} value={branch.branch_id || branch.id}>
                          {branch.branch_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl fullWidth size="small" required>
                    <InputLabel>Price List</InputLabel>
                    <Select
                      value={currentProductPriceList.price_list_id}
                      onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, price_list_id: e.target.value })}
                      label="Price List"
                      sx={{ borderRadius: '8px' }}
                    >
                      {priceLists.map((priceList) => (
                        <MenuItem key={priceList.price_list_id || priceList.id} value={priceList.price_list_id || priceList.id}>
                          {priceList.price_list_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl fullWidth size="small" required>
                    <InputLabel>Product</InputLabel>
                    <Select
                      value={currentProductPriceList.product_id}
                      onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, product_id: e.target.value })}
                      label="Product"
                      sx={{ borderRadius: '8px' }}
                    >
                      {products.map((product) => (
                        <MenuItem key={product.product_id || product.id} value={product.product_id || product.id}>
                          {product.product_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <TextField
                    label="MRP"
                    fullWidth
                    required
                    type="number"
                    value={currentProductPriceList.mrp}
                    onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, mrp: e.target.value })}
                    placeholder="Enter MRP"
                    size="small"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                      }
                    }}
                  />

                  <TextField
                    label="Price 1"
                    fullWidth
                    required
                    type="number"
                    value={currentProductPriceList.price1}
                    onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, price1: e.target.value })}
                    placeholder="Enter price 1"
                    size="small"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                      }
                    }}
                  />

                  <TextField
                    label="Price 2"
                    fullWidth
                    type="number"
                    value={currentProductPriceList.price2}
                    onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, price2: e.target.value })}
                    placeholder="Enter price 2"
                    size="small"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                      }
                    }}
                  />

                  <TextField
                    label="Price 3"
                    fullWidth
                    type="number"
                    value={currentProductPriceList.price3}
                    onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, price3: e.target.value })}
                    placeholder="Enter price 3"
                    size="small"
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                      }
                    }}
                  />
                  {/* <FormControl fullWidth size="small">
          <InputLabel>Discount Type</InputLabel>
          <Select
            value={currentProductPriceList.discount_type}
            onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, discount_type: e.target.value })}
            label="Discount Type"
            sx={{ borderRadius: '8px' }}
          >
            <MenuItem value="PERCENT">Percentage (%)</MenuItem>
            <MenuItem value="FIXED">Fixed Amount (₹)</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Discount"
          fullWidth
          type="number"
          value={currentProductPriceList.discount}
          onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, discount: e.target.value })}
          placeholder="Enter discount"
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                {currentProductPriceList.discount_type === 'PERCENT' ? '%' : '₹'}
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
            }
          }}
        />

        <TextField
          label="Effective From"
          value={currentProductPriceList.effective_from ? dayjs(currentProductPriceList.effective_from).format('DD-MM-YYYY HH:mm') : ''}
          onClick={() => setOpenFromDialog(true)}
          size="small"
          fullWidth
          InputProps={{
            readOnly: true,
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              cursor: 'pointer'
            }
          }}
        />

        <TextField
          label="Effective To"
          value={currentProductPriceList.effective_to ? dayjs(currentProductPriceList.effective_to).format('DD-MM-YYYY HH:mm') : ''}
          onClick={() => setOpenToDialog(true)}
          size="small"
          fullWidth
          InputProps={{
            readOnly: true,
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              cursor: 'pointer'
            }
          }}
        /> */}

                  <FormControlLabel
                    control={
                      <Switch
                        checked={currentProductPriceList.is_active === 1}
                        onChange={(e) => setCurrentProductPriceList({ ...currentProductPriceList, is_active: e.target.checked ? 1 : 0 })}
                        color="primary"
                      />
                    }
                    label="Active Status"
                  />
                </Box>

                {/* Form Footer */}
                <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid #e0e0e0', display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
                  <Button
                    onClick={() => {
                      setOpenDrawer(false);
                      setShowFormTable(false);
                      setNewlyAddedItems([]); // Clear newly added items when canceling
                    }}
                    variant="outlined"
                    size="medium"
                    sx={{ textTransform: 'none', px: 3 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={submitting}
                    size="medium"
                    sx={{ textTransform: 'none', px: 3 }}
                  >
                    {submitting ? 'Saving...' : editMode ? 'Update' : 'Add'}
                  </Button>
                </Box>
              </Box>
            </Paper>
          )}
          {/* Table Below Form */}
          {openDrawer && showFormTable && (
            <Paper sx={{ width: '100%', mt: 3, borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <Box sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Recent Entries
                </Typography>
                {loading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                  </Box>
                ) : newlyAddedItems.length === 0 ? (
                  <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                    No entries yet. Add items using the form above.
                  </Typography>
                ) : (
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Branch</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price List</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Product</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>MRP</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price 1</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price 2</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price 3</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Discount</TableCell>
                          <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {newlyAddedItems.map((item, index) => (
                          <TableRow
                            key={item.price_id || item.product_price_list_id || item.id}
                            sx={{
                              bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                              '&:hover': { bgcolor: '#f0f0f0' },
                              transition: 'background-color 0.2s'
                            }}
                          >
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{getBranchName(item.branch_id)}</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{getPriceListName(item.price_list_id)}</TableCell>
                            <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{getProductName(item.product_id)}</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>₹{parseFloat(item.mrp).toFixed(2)}</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600, color: '#2e7d32' }}>₹{item.price1 ? parseFloat(item.price1).toFixed(2) : '0.00'}</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600, color: '#2e7d32' }}>₹{item.price2 ? parseFloat(item.price2).toFixed(2) : '-'}</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, fontWeight: 600, color: '#2e7d32' }}>₹{item.price3 ? parseFloat(item.price3).toFixed(2) : '-'}</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                              {item.discount ? `${item.discount}${item.discount_type === 'PERCENT' ? '%' : '₹'}` : '-'}
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={item.is_active === 1 ? 'Active' : 'Inactive'}
                                size="small"
                                sx={{
                                  bgcolor: item.is_active === 1 ? '#e8f5e9' : '#ffebee',
                                  color: item.is_active === 1 ? '#2e7d32' : '#c62828',
                                  fontWeight: 500,
                                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                  height: { xs: '20px', sm: '24px' }
                                }}
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<Edit fontSize="small" />}
                                  onClick={() => handleEditProductPriceList(item)}
                                  sx={{
                                    textTransform: 'none',
                                    color: '#1976d2',
                                    borderColor: '#1976d2',
                                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                    px: { xs: 1, sm: 1.5 },
                                    py: 0.5,
                                    '&:hover': {
                                      bgcolor: '#e3f2fd',
                                      borderColor: '#1976d2',
                                    }
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<Delete fontSize="small" />}
                                  onClick={() => handleDeleteClick(item)}
                                  sx={{
                                    textTransform: 'none',
                                    color: '#d32f2f',
                                    borderColor: '#d32f2f',
                                    fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                    px: { xs: 1, sm: 1.5 },
                                    py: 0.5,
                                    '&:hover': {
                                      bgcolor: '#ffebee',
                                      borderColor: '#d32f2f',
                                    }
                                  }}
                                >
                                  Delete
                                </Button>
                              </Box>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Box>
            </Paper>
          )}
          {/* Date Time Picker Dialogs */}
          <Dialog open={openFromDialog} onClose={() => setOpenFromDialog(false)} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 600 }}>Select Effective From Date</DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <StaticDateTimePicker
                value={currentProductPriceList.effective_from}
                onChange={(newValue) => {
                  setCurrentProductPriceList({ ...currentProductPriceList, effective_from: newValue });
                }}
                format="DD-MM-YYYY HH:mm"
              />
            </DialogContent>
            <Divider />
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setOpenFromDialog(false)} variant="outlined" sx={{ textTransform: 'none' }}>
                Cancel
              </Button>
              <Button
                onClick={() => setOpenFromDialog(false)}
                variant="contained"
                disabled={!currentProductPriceList.effective_from}
                sx={{ textTransform: 'none' }}
              >
                Done
              </Button>
            </DialogActions>
          </Dialog>

          <Dialog open={openToDialog} onClose={() => setOpenToDialog(false)} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 600 }}>Select Effective To Date</DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <StaticDateTimePicker
                value={currentProductPriceList.effective_to}
                onChange={(newValue) => {
                  setCurrentProductPriceList({ ...currentProductPriceList, effective_to: newValue });
                }}
                format="DD-MM-YYYY HH:mm"
              />
            </DialogContent>
            <Divider />
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setOpenToDialog(false)} variant="outlined" sx={{ textTransform: 'none' }}>
                Cancel
              </Button>
              <Button
                onClick={() => setOpenToDialog(false)}
                variant="contained"
                disabled={!currentProductPriceList.effective_to}
                sx={{ textTransform: 'none' }}
              >
                Done
              </Button>
            </DialogActions>
          </Dialog>

          {/* Delete Dialog */}
          <Dialog
            open={deleteDialog.open}
            onClose={handleCloseDeleteDialog}
            maxWidth="xs"
            fullWidth
            PaperProps={{
              sx: { borderRadius: '12px', m: 2 }
            }}
          >
            <DialogTitle sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              Delete Product Price
            </DialogTitle>
            <Divider />
            <DialogContent sx={{ pt: 2 }}>
              <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Are you sure you want to delete <strong>{deleteDialog.productName}</strong>?
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                This action cannot be undone.
              </Typography>
            </DialogContent>
            <DialogActions sx={{ p: 2, gap: 1 }}>
              <Button
                onClick={handleCloseDeleteDialog}
                variant="outlined"
                size="small"
                sx={{
                  textTransform: 'none',
                  px: 2
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeleteProductPriceList}
                variant="contained"
                color="error"
                size="small"
                sx={{
                  textTransform: 'none',
                  px: 2
                }}
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>

          {/* Snackbar */}
          <Snackbar
            open={snackbar.open}
            autoHideDuration={3000}
            onClose={handleCloseSnackbar}
            anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Alert
              onClose={handleCloseSnackbar}
              severity={snackbar.severity}
              sx={{ borderRadius: '8px', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              {snackbar.message}
            </Alert>
          </Snackbar>
        </Box>
      </LocalizationProvider>
    </ThemeProvider>
  );
}