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
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { API_BASE_URL } from '../../api';
import { getUserInfo } from '../../Utils/auth';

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

export default function SalesReturn() {
  const [salesReturns, setSalesReturns] = useState([]);
  const [products, setProducts] = useState([]);
  const [stockStatuses, setStockStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [ledgers, setLedgers] = useState([]);
  const [manualTotals, setManualTotals] = useState(false);
  const [branches, setBranches] = useState([]);
const [userInfo, setUserInfo] = useState(null);
  const [currentItem, setCurrentItem] = useState({
    item_id: '',
    stock_status_id: '',
    rate: 0,
    qty: 0,
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [currentSalesReturn, setCurrentSalesReturn] = useState({
    id: null,
    sr_no: '',
    sr_date: new Date().toISOString().split('T')[0],
    ledger_id: '',
    sales_inv_id: null,
    branch_id: '',  // ✅ ADD THIS
    return_type: 'FULL',
    reason: '',
    status: 'DRAFT',
    total_qty: 0,
    gross_amount: 0,
    discount_amount: 0,
    tax_amount: 0,
    net_amount: 0,
    details: []
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, returnId: null, returnNo: '' });

  // Fetch all sales returns
  const fetchSalesReturns = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/sales_return/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setSalesReturns(data);
        } else if (data.data && Array.isArray(data.data)) {
          setSalesReturns(data.data);
        } else {
          setSalesReturns([]);
        }
      } else {
        setSalesReturns([]);
        showSnackbar('Failed to fetch sales returns', 'error');
      }
    } catch (error) {
      console.error('Error fetching sales returns:', error);
      setSalesReturns([]);
      showSnackbar('Error loading sales returns', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch ledgers
  const fetchLedgers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/get_ledger_id`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && Array.isArray(data.data)) {
          setLedgers(data.data);
        } else {
          setLedgers([]);
        }
      }
    } catch (error) {
      console.error('Error fetching ledgers:', error);
      setLedgers([]);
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
      if (data.success && Array.isArray(data.data)) {
        setBranches(data.data);
      }
    }
  } catch (error) {
    console.error('Error fetching branches:', error);
    setBranches([]);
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
  const user = getUserInfo();  // ✅ ADD THIS
  setUserInfo(user);           // ✅ ADD THIS
  
  fetchSalesReturns();
  fetchProducts();
  fetchStockStatuses();
  fetchLedgers();
  fetchBranches();  // ✅ ADD THIS
}, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddSalesReturn = () => {
      const user = getUserInfo();  // ✅ ADD THIS
    setCurrentSalesReturn({
      id: null,
      sr_no: '',
      sr_date: new Date().toISOString().split('T')[0],
      ledger_id: '',
      sales_inv_id: null,
       branch_id: user?.role_id === 1 ? '' : (user?.branch_id || ''),  // ✅ ADD THIS
      return_type: 'FULL',
      reason: '',
      status: 'DRAFT',
      total_qty: 0,
      gross_amount: 0,
      discount_amount: 0,
      tax_amount: 0,
      net_amount: 0,
      details: []
    });
    setEditMode(false);
    setOpenDrawer(true);
    setCurrentItem({ item_id: '', stock_status_id: '', rate: 0, qty: 0, batch_id: '', batch_no: '' });
    setEditingIndex(null);
    setManualTotals(false);

  };

  const handleEditSalesReturn = async (salesReturn) => {
    try {
      const token = localStorage.getItem('token');
      const returnId = salesReturn.sr_id;

      const response = await fetch(
        `${API_BASE_URL}/api/sales_return/list_by_id/${returnId}`,
        {
          method: 'GET',
          headers: {
            Authorization: token,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        showSnackbar('Failed to fetch sales return details', 'error');
        return;
      }

      const result = await response.json();
      const data = result.data || {};

      // ✅ FIX: details are inside data
      const details = data.details || [];

      // ✅ FIX: normalize item values
      const formattedDetails = details.map((item) => ({
        item_id: String(item.item_id),
        stock_status_id: String(item.stock_status_id),
        rate: parseFloat(item.rate),
        qty: parseFloat(item.qty),
      }));

      setCurrentSalesReturn({
        id: data.sr_id,

        sr_no: data.sr_no || '',
        sr_date: data.sr_date
          ? data.sr_date.split('T')[0]
          : new Date().toISOString().split('T')[0],

        // ✅ KEY FIX: customer_id → ledger_id (string for select)
        ledger_id: data.customer_id ? String(data.customer_id) : '',
branch_id: data.branch_id ? String(data.branch_id) : '',  // ✅ ADD THIS
        sales_inv_id: data.sales_inv_id ? String(data.sales_inv_id) : null,
        return_type: data.return_type || 'FULL',
        reason: data.reason || '',
        status: data.status || 'DRAFT',

        // ✅ FIX: numeric parsing
        total_qty: parseFloat(data.total_qty || 0),
        gross_amount: parseFloat(data.gross_amount || 0),
        discount_amount: parseFloat(data.discount_amount || 0),
        tax_amount: parseFloat(data.tax_amount || 0),
        net_amount: parseFloat(data.net_amount || 0),

        details: formattedDetails,
      });

      setEditMode(true);
      setOpenDrawer(true);
      setCurrentItem({
        item_id: '',
        stock_status_id: '',
        rate: 0,
        qty: 0,
        batch_id: '',
        batch_no: '',
      });
      setEditingIndex(null);
    } catch (error) {
      console.error('Error fetching sales return:', error);
      showSnackbar('Error loading sales return details', 'error');
    }
    setManualTotals(false);

  };

  const handleDeleteClick = (salesReturn) => {
    setDeleteDialog({
      open: true,
      returnId: salesReturn.sr_id,
      returnNo: salesReturn.sr_no || 'this sales return'
    });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, returnId: null, returnNo: '' });
  };

  const handleDeleteSalesReturn = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/sales_return/delete/${deleteDialog.returnId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        showSnackbar('Sales return deleted successfully', 'success');
        fetchSalesReturns();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Failed to delete sales return', 'error');
      }
    } catch (error) {
      console.error('Error deleting sales return:', error);
      showSnackbar('Error deleting sales return', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const calculateTotals = (details) => {
    const total_qty = details.reduce((sum, item) => sum + parseFloat(item.qty || 0), 0);
    const gross_amount = details.reduce((sum, item) => sum + (parseFloat(item.qty || 0) * parseFloat(item.rate || 0)), 0);

    return {
      total_qty,
      gross_amount,
      net_amount: gross_amount
    };
  };

  const handleAddItem = () => {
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

    const newDetails = [...currentSalesReturn.details, { ...currentItem }];
    const totals = manualTotals ? {} : calculateTotals(newDetails);

    setCurrentSalesReturn({
      ...currentSalesReturn,
      details: newDetails,
      ...totals
    });

    setCurrentItem({ item_id: '', stock_status_id: '', rate: 0, qty: 0, batch_id: '', batch_no: '' });
    showSnackbar('Item added successfully', 'success');
  };

  const handleEditItem = (index) => {
    setCurrentItem({ ...currentSalesReturn.details[index] });
    setEditingIndex(index);
  };

  const handleUpdateItem = () => {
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

    const newDetails = [...currentSalesReturn.details];
    newDetails[editingIndex] = { ...currentItem };
    const totals = calculateTotals(newDetails);

    setCurrentSalesReturn({
      ...currentSalesReturn,
      details: newDetails,
      ...totals
    });

    setCurrentItem({ item_id: '', stock_status_id: '', rate: 0, qty: 0, batch_id: '', batch_no: '' });
    setEditingIndex(null);
    showSnackbar('Item updated successfully', 'success');
  };

  const handleRemoveItem = (index) => {
    const newDetails = currentSalesReturn.details.filter((_, i) => i !== index);
    const totals = calculateTotals(newDetails);

    setCurrentSalesReturn({
      ...currentSalesReturn,
      details: newDetails,
      ...totals
    });
  };

  const handleSubmit = async () => {
    if (!currentSalesReturn.sr_no) {
      showSnackbar('Return number is required', 'error');
      return;
    }
    if (!currentSalesReturn.sr_date) {
      showSnackbar('Return date is required', 'error');
      return;
    }
    if (!currentSalesReturn.reason) {
      showSnackbar('Reason is required', 'error');
      return;
    }
    if (currentSalesReturn.details.length === 0) {
      showSnackbar('At least one item is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');

      const url = editMode
        ? `${API_BASE_URL}/api/sales_return/update/${currentSalesReturn.id}`
        : `${API_BASE_URL}/api/sales_return/add`;

      const method = editMode ? 'PUT' : 'POST';

      const payload = {
        sr_no: currentSalesReturn.sr_no,
        sr_date: currentSalesReturn.sr_date,

        // ✅ send ledger_id as customer_id
        customer_id: parseInt(currentSalesReturn.ledger_id),
 branch_id: parseInt(currentSalesReturn.branch_id),  // ✅ ADD THIS
        sales_inv_id: currentSalesReturn.sales_inv_id
          ? parseInt(currentSalesReturn.sales_inv_id)
          : null,
        return_type: currentSalesReturn.return_type,
        reason: currentSalesReturn.reason,
        status: currentSalesReturn.status,
        total_qty: parseFloat(currentSalesReturn.total_qty),
        gross_amount: parseFloat(currentSalesReturn.gross_amount),
        discount_amount: parseFloat(currentSalesReturn.discount_amount),
        tax_amount: parseFloat(currentSalesReturn.tax_amount),
        net_amount: parseFloat(currentSalesReturn.net_amount),
        details: currentSalesReturn.details.map(item => ({
          item_id: parseInt(item.item_id),
          stock_status_id: parseInt(item.stock_status_id),
          qty: parseFloat(item.qty),
          rate: parseFloat(item.rate),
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
          editMode ? 'Sales return updated successfully' : 'Sales return added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchSalesReturns();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting sales return:', error);
      showSnackbar('Error saving sales return', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSalesReturns = Array.isArray(salesReturns)
    ? salesReturns.filter((ret) =>
      ret.sr_no?.toString().includes(searchQuery) ||
      ret.reason?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : [];


  const getStatusColor = (status) => {
    switch (status) {
      case 'DRAFT': return 'default';
      case 'POSTED': return 'success';
      case 'CANCELLED': return 'error';
      default: return 'default';
    }
  };

  const getReturnTypeColor = (type) => {
    return type === 'FULL' ? 'error' : 'warning';
  };

  return (
    <ThemeProvider theme={lightTheme}>
      <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: 'background.default', minHeight: '100vh' }}>
        {!openDrawer && (
          <>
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
                Sales Return
              </Typography>

              <Box sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2
              }}>
                <TextField
                  placeholder="Search sales returns..."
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
                  onClick={handleAddSalesReturn}
                  size="medium"
                  sx={{
                    textTransform: 'none',
                    px: 2.5,
                    py: 0.75,
                    fontSize: '0.875rem',
                  }}
                >
                  Add Sales Return
                </Button>
              </Box>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : filteredSalesReturns.length === 0 ? (
              <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  {searchQuery ? 'No sales returns found matching your search' : 'No sales returns available. Click "Add Sales Return" to create one.'}
                </Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Return No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Total Qty</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Net Amount</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredSalesReturns.map((ret, index) => (
                      <TableRow
                        key={ret.sr_id || index}
                        sx={{
                          bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                          '&:hover': { bgcolor: '#f0f0f0' },
                          transition: 'background-color 0.2s'
                        }}
                      >
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{ret.sr_no || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{ret.sr_date || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          {ret.return_type || 'FULL'}
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          {ret.status || 'DRAFT'}
                        </TableCell>

                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{ret.total_qty || 0}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>₹{parseFloat(ret.net_amount || 0).toFixed(2)}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Edit fontSize="small" />}
                              onClick={() => handleEditSalesReturn(ret)}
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
                              onClick={() => handleDeleteClick(ret)}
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

        {openDrawer && (
          <Box sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <Box sx={{
              p: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #e0e0e0',
              bgcolor: 'background.paper'
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                {editMode ? 'Edit Sales Return' : 'Add New Sales Return'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, overflow: 'auto' }}>
              <Grid container spacing={2.5}>
                <Box sx={{ width: '100%', mb: 3 }}>
                  <Card sx={{ width: '100%' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 3, color: '#1976d2' }}>
                        Return Information
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%' }}>
                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Return Number *
                          </Typography>
                          <TextField
                            fullWidth
                            value={currentSalesReturn.sr_no}
                            onChange={(e) => setCurrentSalesReturn({ ...currentSalesReturn, sr_no: e.target.value })}
                            placeholder="Enter return number"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Return Date *
                          </Typography>
                          <TextField
                            type="date"
                            fullWidth
                            value={currentSalesReturn.sr_date}
                            onChange={(e) => setCurrentSalesReturn({ ...currentSalesReturn, sr_date: e.target.value })}
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Customer Ledger *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentSalesReturn.ledger_id}
                            onChange={(e) => setCurrentSalesReturn({ ...currentSalesReturn, ledger_id: e.target.value })}
                            size="small"
                            SelectProps={{ native: true }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          >
                            <option value="">Select Ledger</option>
                            {ledgers.map((ledger) => (
                              <option key={ledger.ledger_id} value={ledger.ledger_id}>
                                {ledger.ledger_code} - {ledger.ledger_name}
                              </option>
                            ))}
                          </TextField>
                        </Box>
                      {/* Branch */}
<Box sx={{ width: '100%' }}>
  <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
    Branch *
  </Typography>
  {userInfo?.role_id === 1 ? (
    // Dropdown for role_id === 1
    <TextField
      select
      fullWidth
      value={currentSalesReturn.branch_id}
      onChange={(e) => setCurrentSalesReturn({ ...currentSalesReturn, branch_id: e.target.value })}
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
  ) : (
    // Read-only display for other roles
    <TextField
      fullWidth
      value={branches.find(b => b.branch_id == userInfo?.branch_id)?.branch_name || 'N/A'}
      size="small"
      disabled
      sx={{ 
        '& .MuiOutlinedInput-root': { 
          borderRadius: '8px',
          bgcolor: '#f5f5f5'
        } 
      }}
    />
  )}
</Box>
                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Sales Invoice ID
                          </Typography>
                          <TextField
                            type="number"
                            fullWidth
                            value={currentSalesReturn.sales_inv_id || ''}
                            onChange={(e) => setCurrentSalesReturn({ ...currentSalesReturn, sales_inv_id: e.target.value })}
                            placeholder="Enter sales invoice ID (optional)"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Return Type *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentSalesReturn.return_type}
                            onChange={(e) => setCurrentSalesReturn({ ...currentSalesReturn, return_type: e.target.value })}
                            size="small"
                            SelectProps={{ native: true }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          >
                            <option value="FULL">FULL</option>
                            <option value="PARTIAL">PARTIAL</option>
                          </TextField>
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Status *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentSalesReturn.status}
                            onChange={(e) => setCurrentSalesReturn({ ...currentSalesReturn, status: e.target.value })}
                            size="small"
                            SelectProps={{ native: true }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          >
                            <option value="DRAFT">DRAFT</option>
                            <option value="POSTED">POSTED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </TextField>
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Reason *
                          </Typography>
                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            value={currentSalesReturn.reason}
                            onChange={(e) => setCurrentSalesReturn({ ...currentSalesReturn, reason: e.target.value })}
                            placeholder="Enter reason for return"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>

                <Box sx={{ width: '100%', mb: 3 }}>
                  <Card sx={{ width: '100%' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mb: 2 }}>
                        Return Items
                      </Typography>

                      <Box sx={{ mb: 3, px: 2, py: 2, width: '100%', border: '1px solid #e0e0e0', borderRadius: '8px', bgcolor: '#f9f9f9' }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>

                          <Box sx={{ flex: '1 1 200px', minWidth: '180px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Product *
                            </Typography>
                            <TextField
                              select
                              fullWidth
                              size="small"
                              value={currentItem.item_id}
                              onChange={(e) => setCurrentItem({ ...currentItem, item_id: e.target.value })}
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

                          <Box sx={{ flex: '1 1 180px', minWidth: '150px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Stock Status *
                            </Typography>
                            <TextField
                              select
                              fullWidth
                              size="small"
                              value={currentItem.stock_status_id}
                              onChange={(e) => setCurrentItem({ ...currentItem, stock_status_id: e.target.value })}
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

                          <Box sx={{ flex: '0 1 100px', minWidth: '90px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Rate *
                            </Typography>
                            <TextField
                              type="number"
                              fullWidth
                              size="small"
                              value={currentItem.rate}
                              onChange={(e) => setCurrentItem({ ...currentItem, rate: e.target.value })}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                          </Box>

                          <Box sx={{ flex: '0 1 100px', minWidth: '90px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Quantity *
                            </Typography>
                            <TextField
                              type="number"
                              fullWidth
                              size="small"
                              value={currentItem.qty}
                              onChange={(e) => setCurrentItem({ ...currentItem, qty: e.target.value })}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                          </Box>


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

                      {currentSalesReturn.details.length > 0 && (
                        <>
                          <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: '8px', mb: 2 }}>
                            <Table size="small">
                              <TableHead>
                                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                  <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                                  <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                  <TableCell sx={{ fontWeight: 600 }}>Rate</TableCell>
                                  <TableCell sx={{ fontWeight: 600 }}>Qty</TableCell>

                                  <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                                  <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {currentSalesReturn.details.map((item, index) => {
                                  const product = products.find(p => p.product_id == item.item_id);
                                  const status = stockStatuses.find(s => s.stock_status_id == item.stock_status_id);
                                  const amount = parseFloat(item.qty) * parseFloat(item.rate);
                                  return (
                                    <TableRow key={index}>
                                      <TableCell>{index + 1}</TableCell>
                                      <TableCell>
                                        {product ? `${product.product_code} - ${product.product_name}` : '-'}
                                      </TableCell>
                                      <TableCell>
                                        {status ? `${status.status_code}` : '-'}
                                      </TableCell>
                                      <TableCell>₹{parseFloat(item.rate).toFixed(2)}</TableCell>
                                      <TableCell>{item.qty}</TableCell>

                                      <TableCell>₹{amount.toFixed(2)}</TableCell>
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

                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 3, p: 2 }}>

                            <Box>
                              <Typography variant="body2">Total Quantity</Typography>
                              <TextField
                                size="small"
                                type="number"
                                value={currentSalesReturn.total_qty}
                                onChange={(e) => {
                                  setManualTotals(true);
                                  setCurrentSalesReturn({
                                    ...currentSalesReturn,
                                    total_qty: parseFloat(e.target.value || 0),
                                  });
                                }}
                              />
                            </Box>

                            <Box>
                              <Typography variant="body2">Gross Amount</Typography>
                              <TextField
                                size="small"
                                type="number"
                                value={currentSalesReturn.gross_amount}
                                onChange={(e) => {
                                  setManualTotals(true);
                                  setCurrentSalesReturn({
                                    ...currentSalesReturn,
                                    gross_amount: parseFloat(e.target.value || 0),
                                  });
                                }}
                              />
                            </Box>

                            <Box>
                              <Typography variant="body2">Net Amount</Typography>
                              <TextField
                                size="small"
                                type="number"
                                value={currentSalesReturn.net_amount}
                                onChange={(e) => {
                                  setManualTotals(true);
                                  setCurrentSalesReturn({
                                    ...currentSalesReturn,
                                    net_amount: parseFloat(e.target.value || 0),
                                  });
                                }}
                              />
                            </Box>

                          </Box>

                        </>
                      )}
                    </CardContent>
                  </Card>
                </Box>
              </Grid>
            </Box>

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
            Delete Sales Return
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.returnNo}</strong>?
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
              onClick={handleDeleteSalesReturn}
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