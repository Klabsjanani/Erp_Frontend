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

export default function PurchaseReturn() {
  const [purchaseReturns, setPurchaseReturns] = useState([]);
  const [branches, setBranches] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [stockStatuses, setStockStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentItem, setCurrentItem] = useState({
    purchase_id: '',
    item_id: '',
    stock_status_id: '',
    qty: 0,
    rate: 0,
    item_discount_per: 0,
    item_tax_rate: 18
  });
  const [editingIndex, setEditingIndex] = useState(null);
const [currentPurchaseReturn, setCurrentPurchaseReturn] = useState({
  id: null,
  pr_no: '',
  pr_date: new Date().toISOString().split('T')[0],
  vendor_id: '',
  branch_id: '',
  remarks: '',
  hdr_discount_per: 0,
  hdr_tax_rate: 18,
  round_off: 0, // ✅ ADD THIS
  purchase_return_items: []
});

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, returnId: null, returnNo: '' });

  // Fetch all purchase returns
  const fetchPurchaseReturns = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/purchase_return/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setPurchaseReturns(data);
        } else if (data.data && Array.isArray(data.data)) {
          setPurchaseReturns(data.data);
        } else {
          setPurchaseReturns([]);
        }
      } else {
        setPurchaseReturns([]);
        showSnackbar('Failed to fetch purchase returns', 'error');
      }
    } catch (error) {
      console.error('Error fetching purchase returns:', error);
      setPurchaseReturns([]);
      showSnackbar('Error loading purchase returns', 'error');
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

  // Fetch vendors
  const fetchVendors = async () => {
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
        const vendorData = data.data || data.vendors || data || [];
        setVendors(Array.isArray(vendorData) ? vendorData : []);
      }
    } catch (error) {
      console.error('Error fetching vendors:', error);
      setVendors([]);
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
    fetchPurchaseReturns();
    fetchBranches();
    fetchVendors();
    fetchProducts();
    fetchStockStatuses();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddPurchaseReturn = () => {
    setCurrentPurchaseReturn({
      id: null,
      pr_no: '',
      pr_date: new Date().toISOString().split('T')[0],
      vendor_id: '',
      branch_id: '',
      remarks: '',
      hdr_discount_per: 0,
      hdr_tax_rate: 18,
      purchase_return_items: []
    });
    setEditMode(false);
    setOpenDrawer(true);
    setCurrentItem({
      purchase_id: '',
      item_id: '',
      stock_status_id: '',
      qty: 0,
      rate: 0,
      item_discount_per: 0,
      item_tax_rate: 18
    });
    setEditingIndex(null);
  };

  const handleEditPurchaseReturn = async (purchaseReturn) => {
    try {
      const token = localStorage.getItem('token');
      const returnId = purchaseReturn.pr_id;
      
      const response = await fetch(`${API_BASE_URL}/api/purchase_return/list_by_id/${returnId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
      const result = await response.json();

const data = result.data; // ✅ header
const items = result.data?.purchase_return_items || []; // ✅ items

const formattedItems = items.map(item => ({
  purchase_id: item.purchase_id,
  item_id: item.item_id,
  stock_status_id: item.stock_status_id || '', // safe
  qty: Number(item.qty),
  rate: Number(item.rate),
  item_gross_amount: Number(item.item_gross_amount),
  item_discount_per: Number(item.item_discount_per || 0),
  item_discount_amount: Number(item.item_discount_amount || 0),
  item_taxable_amount: Number(item.item_taxable_amount),
  item_tax_rate: Number(item.item_tax_rate || 18),
  item_tax_amount: Number(item.item_tax_amount),
  item_net_amount: Number(item.item_net_amount),
}));

 setCurrentPurchaseReturn({
  id: returnId,
  pr_no: data.pr_no || '',
  pr_date: data.pr_date?.split('T')[0],
  vendor_id: data.vendor_id || '',
  branch_id: data.branch_id || '',
  remarks: data.remarks || '',
  hdr_discount_per: Number(data.hdr_discount_per || 0),
  hdr_tax_rate: Number(data.hdr_tax_rate || 18),
  round_off: Number(data.round_off || 0), // ✅ IMPORTANT
  purchase_return_items: formattedItems
});

        
        setEditMode(true);
        setOpenDrawer(true);
        setCurrentItem({
          purchase_id: '',
          item_id: '',
          stock_status_id: '',
          qty: 0,
          rate: 0,
          item_discount_per: 0,
          item_tax_rate: 18
        });
        setEditingIndex(null);
      } else {
        showSnackbar('Failed to fetch purchase return details', 'error');
      }
    } catch (error) {
      console.error('Error fetching purchase return:', error);
      showSnackbar('Error loading purchase return details', 'error');
    }
  };

  const handleDeleteClick = (purchaseReturn) => {
    setDeleteDialog({ 
      open: true, 
      returnId: purchaseReturn.pr_id,
      returnNo: purchaseReturn.pr_no || 'this purchase return' 
    });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, returnId: null, returnNo: '' });
  };

  const handleDeletePurchaseReturn = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/purchase_return/delete/${deleteDialog.returnId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Purchase return deleted successfully', 'success');
        fetchPurchaseReturns();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Failed to delete purchase return', 'error');
      }
    } catch (error) {
      console.error('Error deleting purchase return:', error);
      showSnackbar('Error deleting purchase return', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  // Calculate item amounts
  const calculateItemAmounts = (item) => {
    const grossAmount = item.qty * item.rate;
    const discountAmount = (grossAmount * item.item_discount_per) / 100;
    const taxableAmount = grossAmount - discountAmount;
    const taxAmount = (taxableAmount * item.item_tax_rate) / 100;
    const netAmount = taxableAmount + taxAmount;

    return {
      item_gross_amount: grossAmount,
      item_discount_amount: discountAmount,
      item_taxable_amount: taxableAmount,
      item_tax_amount: taxAmount,
      item_net_amount: netAmount
    };
  };

  const handleAddItem = () => {
    if (!currentItem.purchase_id) {
      showSnackbar('Please select a purchase', 'error');
      return;
    }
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

    const calculatedAmounts = calculateItemAmounts(currentItem);
    
    setCurrentPurchaseReturn({
      ...currentPurchaseReturn,
      purchase_return_items: [...currentPurchaseReturn.purchase_return_items, { ...currentItem, ...calculatedAmounts }]
    });

    setCurrentItem({
      purchase_id: '',
      item_id: '',
      stock_status_id: '',
      qty: 0,
      rate: 0,
      item_discount_per: 0,
      item_tax_rate: 18
    });
    showSnackbar('Item added successfully', 'success');
  };

  const handleEditItem = (index) => {
    setCurrentItem({ ...currentPurchaseReturn.purchase_return_items[index] });
    setEditingIndex(index);
  };

  const handleUpdateItem = () => {
    if (!currentItem.purchase_id) {
      showSnackbar('Please select a purchase', 'error');
      return;
    }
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

    const calculatedAmounts = calculateItemAmounts(currentItem);
    const newItems = [...currentPurchaseReturn.purchase_return_items];
    newItems[editingIndex] = { ...currentItem, ...calculatedAmounts };
    setCurrentPurchaseReturn({ ...currentPurchaseReturn, purchase_return_items: newItems });

    setCurrentItem({
      purchase_id: '',
      item_id: '',
      stock_status_id: '',
      qty: 0,
      rate: 0,
      item_discount_per: 0,
      item_tax_rate: 18
    });
    setEditingIndex(null);
    showSnackbar('Item updated successfully', 'success');
  };

  const handleRemoveItem = (index) => {
    const newItems = currentPurchaseReturn.purchase_return_items.filter((_, i) => i !== index);
    setCurrentPurchaseReturn({ ...currentPurchaseReturn, purchase_return_items: newItems });
  };

  // Calculate header totals
const calculateHeaderTotals = () => {
  let grossAmount = 0;

  currentPurchaseReturn.purchase_return_items.forEach(item => {
    grossAmount += Number(item.item_gross_amount || 0);
  });

  const discountPer = Number(currentPurchaseReturn.hdr_discount_per || 0);
  const taxRate = Number(currentPurchaseReturn.hdr_tax_rate || 0);
  const roundOff = Number(currentPurchaseReturn.round_off || 0);

  const hdrDiscountAmount = (grossAmount * discountPer) / 100;
  const hdrTaxableAmount = grossAmount - hdrDiscountAmount;
  const hdrTaxAmount = (hdrTaxableAmount * taxRate) / 100;
  const netBillAmount = hdrTaxableAmount + hdrTaxAmount + roundOff;

  return {
    hdr_gross_amount: grossAmount,
    hdr_discount_amount: hdrDiscountAmount,
    hdr_taxable_amount: hdrTaxableAmount,
    hdr_tax_amount: hdrTaxAmount,
    round_off: roundOff,          // ✅ ADD
    net_bill_amount: netBillAmount
  };
};


  const handleSubmit = async () => {
    if (!currentPurchaseReturn.pr_no) {
      showSnackbar('PR number is required', 'error');
      return;
    }
    if (!currentPurchaseReturn.pr_date) {
      showSnackbar('PR date is required', 'error');
      return;
    }
    if (!currentPurchaseReturn.vendor_id) {
      showSnackbar('Vendor is required', 'error');
      return;
    }
    if (!currentPurchaseReturn.branch_id) {
      showSnackbar('Branch is required', 'error');
      return;
    }
    if (currentPurchaseReturn.purchase_return_items.length === 0) {
      showSnackbar('At least one item is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const totals = calculateHeaderTotals();
      
      const url = editMode 
        ? `${API_BASE_URL}/api/purchase_return/update/${currentPurchaseReturn.id}`
        : `${API_BASE_URL}/api/purchase_return/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const payload = {
        pr_no: currentPurchaseReturn.pr_no,
        pr_date: currentPurchaseReturn.pr_date,
        vendor_id: parseInt(currentPurchaseReturn.vendor_id),
        branch_id: parseInt(currentPurchaseReturn.branch_id),
        remarks: currentPurchaseReturn.remarks,
        hdr_gross_amount: totals.hdr_gross_amount,
        hdr_discount_per: parseFloat(currentPurchaseReturn.hdr_discount_per),
        hdr_discount_amount: totals.hdr_discount_amount,
        hdr_taxable_amount: totals.hdr_taxable_amount,
        hdr_tax_rate: parseFloat(currentPurchaseReturn.hdr_tax_rate),
        hdr_tax_amount: totals.hdr_tax_amount,
    round_off: parseFloat(currentPurchaseReturn.round_off || 0),
net_bill_amount:
  totals.net_bill_amount + parseFloat(currentPurchaseReturn.round_off || 0),

        purchase_return_items: currentPurchaseReturn.purchase_return_items.map(item => ({
          purchase_id: parseInt(item.purchase_id),
          item_id: parseInt(item.item_id),
          stock_status_id: parseInt(item.stock_status_id),
          qty: parseFloat(item.qty),
          rate: parseFloat(item.rate),
          item_gross_amount: item.item_gross_amount,
          item_discount_per: parseFloat(item.item_discount_per),
          item_discount_amount: item.item_discount_amount,
          item_taxable_amount: item.item_taxable_amount,
          item_tax_rate: parseFloat(item.item_tax_rate),
          item_tax_amount: item.item_tax_amount,
          item_net_amount: item.item_net_amount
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
          editMode ? 'Purchase return updated successfully' : 'Purchase return added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchPurchaseReturns();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting purchase return:', error);
      showSnackbar('Error saving purchase return', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPurchaseReturns = Array.isArray(purchaseReturns) 
    ? purchaseReturns.filter((pr) => 
        pr.pr_no?.toString().includes(searchQuery) ||
        pr.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const totals = calculateHeaderTotals();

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
                Purchase Return
              </Typography>

              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2
              }}>
                <TextField
                  placeholder="Search purchase returns..."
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
                  onClick={handleAddPurchaseReturn}
                  size="medium"
                  sx={{
                    textTransform: 'none',
                    px: 2.5,
                    py: 0.75,
                    fontSize: '0.875rem',
                  }}
                >
                  Add Purchase Return
                </Button>
              </Box>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : filteredPurchaseReturns.length === 0 ? (
              <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  {searchQuery ? 'No purchase returns found matching your search' : 'No purchase returns available. Click "Add Purchase Return" to create one.'}
                </Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>PR No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Vendor</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Branch</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Amount</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Remarks</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredPurchaseReturns.map((pr, index) => (
                      <TableRow 
                        key={pr.pr_id || index}
                        sx={{ 
                          bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                          '&:hover': { bgcolor: '#f0f0f0' },
                          transition: 'background-color 0.2s'
                        }}
                      >
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{pr.pr_no || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{pr.pr_date || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{pr.vendor_name || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{pr.branch_name || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>₹{Number(pr.net_bill_amount || 0).toFixed(2)}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{pr.remarks || '-'}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Edit fontSize="small" />}
                              onClick={() => handleEditPurchaseReturn(pr)}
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
                              onClick={() => handleDeleteClick(pr)}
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
                {editMode ? 'Edit Purchase Return' : 'Add New Purchase Return'}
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
                            PR Number *
                          </Typography>
                          <TextField
                            fullWidth
                            value={currentPurchaseReturn.pr_no}
                            onChange={(e) => setCurrentPurchaseReturn({ ...currentPurchaseReturn, pr_no: e.target.value })}
                            placeholder="Enter PR number"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            PR Date *
                          </Typography>
                          <TextField
                            type="date"
                            fullWidth
                            value={currentPurchaseReturn.pr_date}
                            onChange={(e) => setCurrentPurchaseReturn({ ...currentPurchaseReturn, pr_date: e.target.value })}
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Vendor *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentPurchaseReturn.vendor_id}
                            onChange={(e) => setCurrentPurchaseReturn({ ...currentPurchaseReturn, vendor_id: e.target.value })}
                            size="small"
                            SelectProps={{
                              native: true,
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          >
                            <option value="">Select Vendor</option>
                            {vendors.map((vendor) => (
                            <option key={vendor.ledger_id} value={vendor.ledger_id}>
                                {vendor.ledger_name}
                              </option>
                            ))}
                          </TextField>
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Branch *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentPurchaseReturn.branch_id}
                            onChange={(e) => setCurrentPurchaseReturn({ ...currentPurchaseReturn, branch_id: e.target.value })}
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

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Header Discount (%)
                          </Typography>
                          <TextField
                            type="number"
                            fullWidth
                            value={currentPurchaseReturn.hdr_discount_per}
                            onChange={(e) => setCurrentPurchaseReturn({ ...currentPurchaseReturn, hdr_discount_per: e.target.value })}
                            placeholder="0.00"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Header Tax Rate (%)
                          </Typography>
                          <TextField
                            type="number"
                            fullWidth
                            value={currentPurchaseReturn.hdr_tax_rate}
                            onChange={(e) => setCurrentPurchaseReturn({ ...currentPurchaseReturn, hdr_tax_rate: e.target.value })}
                            placeholder="18.00"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>
<Box sx={{ width: '100%' }}>
  <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
    Round Off
  </Typography>
  <TextField
    type="number"
    fullWidth
    value={currentPurchaseReturn.round_off}
    onChange={(e) =>
      setCurrentPurchaseReturn({
        ...currentPurchaseReturn,
        round_off: e.target.value,
      })
    }
    size="small"
    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
  />
</Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Remarks
                          </Typography>
                          <TextField
                            fullWidth
                            multiline
                            rows={2}
                            value={currentPurchaseReturn.remarks}
                            onChange={(e) => setCurrentPurchaseReturn({ ...currentPurchaseReturn, remarks: e.target.value })}
                            placeholder="Enter remarks"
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
                          
                          <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Purchase *
                            </Typography>
                       <TextField
  fullWidth
  size="small"
  value={currentItem.purchase_id}
  onChange={(e) =>
    setCurrentItem({ ...currentItem, purchase_id: e.target.value })
  }
  placeholder="Enter Purchase ID / No"
  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
/>

                          </Box>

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

                          <Box sx={{ flex: '1 1 180px', minWidth: '150px' }}>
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

                          <Box sx={{ flex: '0 1 100px', minWidth: '80px' }}>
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

                          <Box sx={{ flex: '0 1 100px', minWidth: '80px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Qty *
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

                          <Box sx={{ flex: '0 1 100px', minWidth: '80px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Disc %
                            </Typography>
                            <TextField
                              type="number"
                              fullWidth
                              size="small"
                              value={currentItem.item_discount_per}
                              onChange={(e) =>
                                setCurrentItem({ ...currentItem, item_discount_per: e.target.value })
                              }
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                          </Box>

                          <Box sx={{ flex: '0 1 100px', minWidth: '80px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Tax %
                            </Typography>
                            <TextField
                              type="number"
                              fullWidth
                              size="small"
                              value={currentItem.item_tax_rate}
                              onChange={(e) =>
                                setCurrentItem({ ...currentItem, item_tax_rate: e.target.value })
                              }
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

                      {currentPurchaseReturn.purchase_return_items.length > 0 && (
                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: '8px', mb: 3 }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Qty</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Rate</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Gross</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Disc</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Tax</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Net</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {currentPurchaseReturn.purchase_return_items.map((item, index) => {
                                const product = products.find(p => p.product_id == item.item_id);
                                const status = stockStatuses.find(s => s.stock_status_id == item.stock_status_id);
                                return (
                                  <TableRow key={index}>
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell>
                                      {product ? `${product.product_code}` : '-'}
                                    </TableCell>
                                    <TableCell>
                                      {status ? status.status_code : '-'}
                                    </TableCell>
                                    <TableCell>{item.qty}</TableCell>
                                    <TableCell>₹{parseFloat(item.rate).toFixed(2)}</TableCell>
                                    <TableCell>₹{item.item_gross_amount?.toFixed(2)}</TableCell>
                                    <TableCell>₹{item.item_discount_amount?.toFixed(2)}</TableCell>
                                    <TableCell>₹{item.item_tax_amount?.toFixed(2)}</TableCell>
                                    <TableCell>₹{item.item_net_amount?.toFixed(2)}</TableCell>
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

                      {currentPurchaseReturn.purchase_return_items.length > 0 && (
                        <Card sx={{ bgcolor: '#f5f5f5', p: 2 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                            Bill Summary
                          </Typography>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2">Gross Amount:</Typography>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                ₹{totals.hdr_gross_amount.toFixed(2)}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2">
                                Discount ({currentPurchaseReturn.hdr_discount_per}%):
                              </Typography>
                              <Typography variant="body2" sx={{ fontWeight: 500, color: '#d32f2f' }}>
                                -₹{totals.hdr_discount_amount.toFixed(2)}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2">Taxable Amount:</Typography>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                ₹{totals.hdr_taxable_amount.toFixed(2)}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2">
                                Tax ({currentPurchaseReturn.hdr_tax_rate}%):
                              </Typography>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                ₹{totals.hdr_tax_amount.toFixed(2)}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2">Round Off:</Typography>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            ₹{Number(currentPurchaseReturn.round_off || 0).toFixed(2)}
                              </Typography>
                            </Box>
                            <Divider sx={{ my: 1 }} />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                                Net Bill Amount:
                              </Typography>
                              <Typography variant="body1" sx={{ fontWeight: 600, color: '#1976d2' }}>
                  ₹{totals.net_bill_amount.toFixed(2)}

                              </Typography>
                            </Box>
                          </Box>
                        </Card>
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
            Delete Purchase Return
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
              onClick={handleDeletePurchaseReturn} 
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