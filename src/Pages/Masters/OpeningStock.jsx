import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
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
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Close,
  Remove,
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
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

export default function OpeningStockMaster() {
  const [openingStocks, setOpeningStocks] = useState([]);
  const [branches, setBranches] = useState([]);
  const [products, setProducts] = useState([]);
  const [stockStatuses, setStockStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentItem, setCurrentItem] = useState({ item_id: '', stock_status_id: '', rate: 0, qty: 0 });
const [editingIndex, setEditingIndex] = useState(null);
  const [currentOpeningStock, setCurrentOpeningStock] = useState({
    id: null,
    branch_id: '',
    tran_date: new Date().toISOString().split('T')[0],
    ref_id: '',
    reference_no: '',
    remarks: '',
    is_system_generated: 0,
    items: []
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, stockId: null, stockRef: '' });

  // Fetch all opening stocks
  const fetchOpeningStocks = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/opening_stock/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setOpeningStocks(data);
        } else if (data.data && Array.isArray(data.data)) {
          setOpeningStocks(data.data);
        } else {
          setOpeningStocks([]);
        }
      } else {
        setOpeningStocks([]);
        showSnackbar('Failed to fetch opening stocks', 'error');
      }
    } catch (error) {
      console.error('Error fetching opening stocks:', error);
      setOpeningStocks([]);
      showSnackbar('Error loading opening stocks', 'error');
    } finally {
      setLoading(false);
    }
  };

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
        const branchData = data.data || data.branches || data || [];
        setBranches(Array.isArray(branchData) ? branchData : []);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
      setBranches([]);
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
        if (data.success && Array.isArray(data.data)) {
          setProducts(data.data);
        } else if (Array.isArray(data)) {
          setProducts(data);
        } else {
          setProducts([]);
        }
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    }
  };

// Fetch stock statuses
const fetchStockStatuses = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/common_api/item_status/custom_list`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: ["stock_status_id", "status_code", "status_name", "status_type", "is_saleable", "affects_stock"]
      }),
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setStockStatuses(data.data);
      } else {
        setStockStatuses([]);
      }
    }
  } catch (error) {
    console.error('Error fetching stock statuses:', error);
    setStockStatuses([]);
  }
};
  useEffect(() => {
    fetchOpeningStocks();
    fetchBranches();
    fetchProducts();
    fetchStockStatuses();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddOpeningStock = () => {
    setCurrentOpeningStock({
      id: null,
      branch_id: '',
      tran_date: new Date().toISOString().split('T')[0],
      ref_id: '',
      reference_no: '',
      remarks: '',
      is_system_generated: 0,
  items: []
    });
    setEditMode(false);
    setOpenDrawer(true);
    setCurrentItem({ item_id: '', stock_status_id: '', rate: 0, qty: 0 });
setEditingIndex(null);
  };

const handleEditOpeningStock = async (stock) => {
  try {
    const token = localStorage.getItem('token');
    const stockId = stock.stock_txn_id;
    
    const response = await fetch(`${API_BASE_URL}/api/opening_stock/list_by_id/${stockId}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      const result = await response.json();
      const data = result.data || result;
      const items = result.items || []; // ← Get items from root level
      
      // Map items to match the form structure
      const formattedItems = items.map(item => ({
        item_id: item.item_id,
        stock_status_id: item.stock_status_id,
        rate: parseFloat(item.rate),
        qty: parseFloat(item.qty_in) // ← Use qty_in from API
      }));
      
      // Prefill the form with fetched data
      setCurrentOpeningStock({
        id: stockId,
        branch_id: data.branch_id || '',
        tran_date: data.tran_date ? data.tran_date.split('T')[0] : new Date().toISOString().split('T')[0],
        ref_id: data.ref_id || '',
        reference_no: data.reference_no || '',
        remarks: data.remarks || '',
        is_system_generated: data.is_system_generated || 0,
        items: formattedItems // ← Use formatted items
      });
      
      setEditMode(true);
      setOpenDrawer(true);
      setCurrentItem({ item_id: '', stock_status_id: '', rate: 0, qty: 0 });
      setEditingIndex(null);
    } else {
      showSnackbar('Failed to fetch opening stock details', 'error');
    }
  } catch (error) {
    console.error('Error fetching opening stock:', error);
    showSnackbar('Error loading opening stock details', 'error');
  }
};

const handleDeleteClick = (stock) => {
  setDeleteDialog({ 
    open: true, 
    stockId: stock.stock_txn_id, // ← Use stock_txn_id
    stockRef: stock.reference_no || 'this opening stock' 
  });
};

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, stockId: null, stockRef: '' });
  };

const handleDeleteOpeningStock = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/api/opening_stock/delete/${deleteDialog.stockId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      showSnackbar('Opening stock deleted successfully', 'success');
      fetchOpeningStocks(); // Refresh the list
    } else {
      const errorData = await response.json();
      showSnackbar(errorData.message || 'Failed to delete opening stock', 'error');
    }
  } catch (error) {
    console.error('Error deleting opening stock:', error);
    showSnackbar('Error deleting opening stock', 'error');
  } finally {
    handleCloseDeleteDialog();
  }
};
const handleAddItem = () => {
  // Validate current item
  if (!currentItem.item_id) {
    showSnackbar('Please select a product', 'error');
    return;
  }
  if (!currentItem.stock_status_id) {
    showSnackbar('Please select stock status', 'error');
    return;
  }
  if (!currentItem.rate || currentItem.rate <= 0) {
    showSnackbar('Please enter a valid rate', 'error');
    return;
  }
  if (!currentItem.qty || currentItem.qty <= 0) {
    showSnackbar('Please enter a valid quantity', 'error');
    return;
  }

  // Add item to list
  setCurrentOpeningStock({
    ...currentOpeningStock,
    items: [...currentOpeningStock.items, { ...currentItem }]
  });

  // Clear the form
  setCurrentItem({ item_id: '', stock_status_id: '', rate: 0, qty: 0 });
  showSnackbar('Item added successfully', 'success');
};
const handleEditItem = (index) => {
  setCurrentItem({ ...currentOpeningStock.items[index] });
  setEditingIndex(index);
};

const handleUpdateItem = () => {
  // Validate current item
  if (!currentItem.item_id) {
    showSnackbar('Please select a product', 'error');
    return;
  }
  if (!currentItem.stock_status_id) {
    showSnackbar('Please select stock status', 'error');
    return;
  }
  if (!currentItem.rate || currentItem.rate <= 0) {
    showSnackbar('Please enter a valid rate', 'error');
    return;
  }
  if (!currentItem.qty || currentItem.qty <= 0) {
    showSnackbar('Please enter a valid quantity', 'error');
    return;
  }

  // Update item in list
  const newItems = [...currentOpeningStock.items];
  newItems[editingIndex] = { ...currentItem };
  setCurrentOpeningStock({ ...currentOpeningStock, items: newItems });

  // Clear the form and exit edit mode
  setCurrentItem({ item_id: '', stock_status_id: '', rate: 0, qty: 0 });
  setEditingIndex(null);
  showSnackbar('Item updated successfully', 'success');
};
  const handleRemoveItem = (index) => {
    const newItems = currentOpeningStock.items.filter((_, i) => i !== index);
    setCurrentOpeningStock({ ...currentOpeningStock, items: newItems });
  };
  const handleSubmit = async () => {
    // Validations
    if (!currentOpeningStock.branch_id) {
      showSnackbar('Branch is required', 'error');
      return;
    }
    if (!currentOpeningStock.tran_date) {
      showSnackbar('Transaction date is required', 'error');
      return;
    }
    if (!currentOpeningStock.ref_id) {
      showSnackbar('Reference ID is required', 'error');
      return;
    }
    if (!currentOpeningStock.reference_no) {
      showSnackbar('Reference number is required', 'error');
      return;
    }
    if (currentOpeningStock.items.length === 0) {
      showSnackbar('At least one item is required', 'error');
      return;
    }

    // Validate items
    for (let i = 0; i < currentOpeningStock.items.length; i++) {
      const item = currentOpeningStock.items[i];
      if (!item.item_id) {
        showSnackbar(`Item ${i + 1}: Product is required`, 'error');
        return;
      }
      if (!item.stock_status_id) {
        showSnackbar(`Item ${i + 1}: Stock status is required`, 'error');
        return;
      }
      if (!item.rate || item.rate <= 0) {
        showSnackbar(`Item ${i + 1}: Valid rate is required`, 'error');
        return;
      }
      if (!item.qty || item.qty <= 0) {
        showSnackbar(`Item ${i + 1}: Valid quantity is required`, 'error');
        return;
      }
    }
setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      // Call item status API if in edit mode
      if (editMode) {
        await fetch(`${API_BASE_URL}/api/common_api/item_status/custom_list`, {
          method: 'POST',
          headers: {
            'Authorization': token,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            fields: ["stock_status_id", "status_code", "status_name", "status_type", "is_saleable", "affects_stock"]
          }),
        });
      }
      
      const url = editMode 
        ? `${API_BASE_URL}/api/opening_stock/update/${currentOpeningStock.id}`
        : `${API_BASE_URL}/api/opening_stock/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const payload = {
        branch_id: parseInt(currentOpeningStock.branch_id),
        tran_date: currentOpeningStock.tran_date,
        ref_id: parseInt(currentOpeningStock.ref_id),
        reference_no: parseInt(currentOpeningStock.reference_no),
        remarks: currentOpeningStock.remarks,
        is_system_generated: currentOpeningStock.is_system_generated,
        items: currentOpeningStock.items.map(item => ({
          item_id: parseInt(item.item_id),
          stock_status_id: parseInt(item.stock_status_id),
          rate: parseFloat(item.rate),
          qty: parseFloat(item.qty)
        }))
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
          editMode ? 'Opening stock updated successfully' : 'Opening stock added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchOpeningStocks();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting opening stock:', error);
      showSnackbar('Error saving opening stock', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredOpeningStocks = Array.isArray(openingStocks) 
    ? openingStocks.filter((stock) => 
        stock.reference_no?.toString().includes(searchQuery) ||
        stock.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

return (
    <ThemeProvider theme={lightTheme}>
      <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: 'background.default', minHeight: '100vh' }}>
        {!openDrawer && (
          <>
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
                Opening Stock Master
              </Typography>

              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2
              }}>
                <TextField
                  placeholder="Search opening stocks..."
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
                  onClick={handleAddOpeningStock}
                  size="medium"
                  sx={{
                    textTransform: 'none',
                    px: 2.5,
                    py: 0.75,
                    fontSize: '0.875rem',
                  }}
                >
                  Add Opening Stock
                </Button>
              </Box>
            </Box>

            {/* Table */}
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : filteredOpeningStocks.length === 0 ? (
              <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  {searchQuery ? 'No opening stocks found matching your search' : 'No opening stocks available. Click "Add Opening Stock" to create one.'}
                </Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Branch</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Ref ID</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Reference No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Remarks</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredOpeningStocks.map((stock, index) => (
                      <TableRow 
                key={stock.stock_txn_id || index} // ← Use stock_txn_id
                        sx={{ 
                          bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                          '&:hover': { bgcolor: '#f0f0f0' },
                          transition: 'background-color 0.2s'
                        }}
                      >
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{stock.branch_name || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{stock.tran_date || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{stock.ref_id || '-'}</TableCell>
                        <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{stock.reference_no || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{stock.remarks || '-'}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Edit fontSize="small" />}
                              onClick={() => handleEditOpeningStock(stock)}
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
                              onClick={() => handleDeleteClick(stock)}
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
          </>
        )}

        {/* Full Screen Form */}
        {openDrawer && (
          <Box sx={{ 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column' 
          }}>
            {/* Form Header */}
            <Box sx={{ 
              p: 2, 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              borderBottom: '1px solid #e0e0e0',
              bgcolor: 'background.paper'
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                {editMode ? 'Edit Opening Stock' : 'Add New Opening Stock'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Form Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, overflow: 'auto' }}>
              <Grid container spacing={2.5}>
{/* Header Information Card */}
{/* Header Information Card */}
<Box sx={{ width: '100%', mb: 3 }}>
  <Card sx={{ width: '100%' }}>
    <CardContent sx={{ p: 3 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 3, color: '#1976d2' }}>
        Stock Information
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%' }}>
        {/* Branch Field */}
        <Box sx={{ width: '100%' }}>
          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
            Branch *
          </Typography>
          <TextField
            select
            fullWidth
            value={currentOpeningStock.branch_id}
            onChange={(e) => setCurrentOpeningStock({ ...currentOpeningStock, branch_id: e.target.value })}
            size="small"
            SelectProps={{
              native: true,
            }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          >
            <option value="">Select Branch</option>
            {branches.map((branch) => (
              <option key={branch.branch_id} value={branch.branch_id}>
                {branch.branch_name}
              </option>
            ))}
          </TextField>
        </Box>

        {/* Transaction Date Field */}
        <Box sx={{ width: '100%' }}>
          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
            Transaction Date *
          </Typography>
          <TextField
            type="date"
            fullWidth
            value={currentOpeningStock.tran_date}
            onChange={(e) => setCurrentOpeningStock({ ...currentOpeningStock, tran_date: e.target.value })}
            size="small"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          />
        </Box>

        {/* Reference ID Field */}
        <Box sx={{ width: '100%' }}>
          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
            Reference ID *
          </Typography>
          <TextField
            type="number"
            fullWidth
            value={currentOpeningStock.ref_id}
            onChange={(e) => setCurrentOpeningStock({ ...currentOpeningStock, ref_id: e.target.value })}
            placeholder="Enter reference ID"
            size="small"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          />
        </Box>

        {/* Reference Number Field */}
        <Box sx={{ width: '100%' }}>
          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
            Reference Number *
          </Typography>
          <TextField
            type="number"
            fullWidth
            value={currentOpeningStock.reference_no}
            onChange={(e) => setCurrentOpeningStock({ ...currentOpeningStock, reference_no: e.target.value })}
            placeholder="Enter reference number"
            size="small"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          />
        </Box>

        {/* Remarks Field */}
        <Box sx={{ width: '100%' }}>
          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
            Remarks
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={2}
            value={currentOpeningStock.remarks}
            onChange={(e) => setCurrentOpeningStock({ ...currentOpeningStock, remarks: e.target.value })}
            placeholder="Enter remarks"
            size="small"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          />
        </Box>
      </Box>
    </CardContent>
  </Card>
</Box>
     
         {/* Items Card */}
<Box sx={{ width: '100%', mb: 3 }}>
  <Card sx={{ width: '100%' }}>
    <CardContent sx={{ p: 3 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mb: 2 }}>
        Stock Items
      </Typography>

      {/* Add/Edit Item Row */}
      <Box sx={{ mb: 3, px: 2, py: 2, width: '100%', border: '1px solid #e0e0e0', borderRadius: '8px', bgcolor: '#f9f9f9' }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          
          {/* Product */}
          <Box sx={{ flex: '1 1 250px', minWidth: '200px' }}>
            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
              Product *
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={currentItem.item_id}
              onChange={(e) =>
                setCurrentItem({ ...currentItem, item_id: e.target.value })
              }
              SelectProps={{ native: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
            >
              <option value="">Select Product</option>
              {products.map((product) => (
                <option key={product.product_id} value={product.product_id}>
                  {product.product_code} - {product.product_name}
                </option>
              ))}
            </TextField>
          </Box>

          {/* Stock Status */}
          <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
              Stock Status *
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={currentItem.stock_status_id}
              onChange={(e) =>
                setCurrentItem({ ...currentItem, stock_status_id: e.target.value })
              }
              SelectProps={{ native: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
            >
              <option value="">Select Status</option>
              {stockStatuses.map((status) => (
                <option key={status.stock_status_id} value={status.stock_status_id}>
                  {status.status_code} - {status.status_name}
                </option>
              ))}
            </TextField>
          </Box>

          {/* Rate */}
          <Box sx={{ flex: '0 1 120px', minWidth: '100px' }}>
            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
              Rate *
            </Typography>
            <TextField
              type="number"
              fullWidth
              size="small"
              value={currentItem.rate}
              onChange={(e) =>
                setCurrentItem({ ...currentItem, rate: e.target.value })
              }
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
            />
          </Box>

          {/* Quantity */}
          <Box sx={{ flex: '0 1 120px', minWidth: '100px' }}>
            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
              Quantity *
            </Typography>
            <TextField
              type="number"
              fullWidth
              size="small"
              value={currentItem.qty}
              onChange={(e) =>
                setCurrentItem({ ...currentItem, qty: e.target.value })
              }
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
            />
          </Box>

          {/* Add / Update Button */}
          <Box sx={{ flex: '0 0 auto' }}>
            <Button
              variant="contained"
              startIcon={editingIndex !== null ? <Edit /> : <Add />}
              onClick={editingIndex !== null ? handleUpdateItem : handleAddItem}
              sx={{ height: '40px', textTransform: 'none', px: 3 }}
            >
              {editingIndex !== null ? 'Update' : 'Add'}
            </Button>
          </Box>

        </Box>
      </Box>

      {/* Items Table */}
      {currentOpeningStock.items.length > 0 && (
        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Rate</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Quantity</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {currentOpeningStock.items.map((item, index) => {
                const product = products.find(p => p.product_id == item.item_id);
                const status = stockStatuses.find(s => s.stock_status_id == item.stock_status_id);
                return (
                  <TableRow key={index}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      {product ? `${product.product_code} - ${product.product_name}` : '-'}
                    </TableCell>
                    <TableCell>
                      {status ? `${status.status_code} - ${status.status_name}` : '-'}
                    </TableCell>
                    <TableCell>{parseFloat(item.rate).toFixed(2)}</TableCell>
                    <TableCell>{item.qty}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleEditItem(index)}
                        sx={{ color: '#1976d2', mr: 0.5 }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleRemoveItem(index)}
                        sx={{ color: '#d32f2f' }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </CardContent>
  </Card>
</Box>
              </Grid>
            </Box>

     {/* Form Footer */}
<Box sx={{ 
  p: 2, 

  display: 'flex',
  justifyContent: 'flex-end',
  gap: 1.5,
 
}}>
  <Button 
    onClick={() => setOpenDrawer(false)}
    variant="outlined"
    size="small"
    sx={{
      textTransform: 'none',
      px: 3,
      py: 0.75
    }}
  >
    Cancel
  </Button>
  <Button 
    onClick={handleSubmit} 
    variant="contained" 
    disabled={submitting}
    size="small"
    sx={{
      textTransform: 'none',
      px: 3,
      py: 0.75
    }}
  >
    {submitting ? 'Saving...' : editMode ? 'Update' : 'Save'}
  </Button>
</Box>
          </Box>
        )}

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
            Delete Opening Stock
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.stockRef}</strong>?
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
              onClick={handleDeleteOpeningStock} 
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
    </ThemeProvider>
  );
}