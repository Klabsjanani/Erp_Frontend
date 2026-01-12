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

export default function SalesReceiptMaster() {
  const [receipts, setReceipts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [ledgers, setLedgers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [branches, setBranches] = useState([]);
const [userInfo, setUserInfo] = useState(null);
const [currentDetail, setCurrentDetail] = useState({
  ledger_type: 'BANK',
  payment_mode: 'CHEQUE',
  ledger_id: '',
  amount: 0,
  ref_no: '',
  ref_date: new Date().toISOString().split('T')[0]
});
  const [editingIndex, setEditingIndex] = useState(null);
  const [currentReceipt, setCurrentReceipt] = useState({
    id: null,
    ac_yr_id: 1,
    branch_id: '', // ADD THIS
    receipt_no: '',
    receipt_date: new Date().toISOString().split('T')[0],
    customer_id: '',
    receipt_type: 'advance',
    total_amount: 0,
    ref_no: '',
    remarks: '',
    details: []
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, receiptId: null, receiptNo: '' });

  const receiptTypes = [
    { value: 'advance', label: 'Advance' },
    { value: 'on_account', label: 'On Account' }
  ];
const paymentModes = [
  { value: 'CHEQUE', label: 'Cheque' },
  { value: 'CREDIT CARD', label: 'Credit Card' },
  { value: 'DEBIT CARD', label: 'Debit Card' },
  { value: 'DEMAND DRAFT', label: 'Demand Draft' },
  { value: 'UPI', label: 'UPI' }
];

const ledgerTypes = [
  { value: 'CASH', label: 'Cash' },
  { value: 'BANK', label: 'Bank' },
  { value: 'TDS', label: 'TDS' }
];

  // Fetch all receipts
  const fetchReceipts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/sales_receipt/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setReceipts(data);
        } else if (data.data && Array.isArray(data.data)) {
          setReceipts(data.data);
        } else {
          setReceipts([]);
        }
      } else {
        setReceipts([]);
        showSnackbar('Failed to fetch receipts', 'error');
      }
    } catch (error) {
      console.error('Error fetching receipts:', error);
      setReceipts([]);
      showSnackbar('Error loading receipts', 'error');
    } finally {
      setLoading(false);
    }
  };

 // Fetch customers
const fetchCustomers = async () => {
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
      const customerData = data.data || [];
      setCustomers(Array.isArray(customerData) ? customerData : []);
    }
  } catch (error) {
    console.error('Error fetching customers:', error);
    setCustomers([]);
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
      const branchData = data.data || [];
      setBranches(Array.isArray(branchData) ? branchData : []);
    }
  } catch (error) {
    console.error('Error fetching branches:', error);
    setBranches([]);
  }
};
  // Fetch ledgers
  const fetchLedgers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/ledger/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        const ledgerData = data.data || data.ledgers || data || [];
        setLedgers(Array.isArray(ledgerData) ? ledgerData : []);
      }
    } catch (error) {
      console.error('Error fetching ledgers:', error);
      setLedgers([]);
    }
  };
useEffect(() => {
  // Get userinfo from localStorage
  const storedUserInfo = localStorage.getItem('userinfo');
  if (storedUserInfo) {
    setUserInfo(JSON.parse(storedUserInfo));
  }
  
  fetchReceipts();
  fetchCustomers();
  fetchLedgers();
  fetchBranches(); // ADD THIS
}, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddReceipt = () => {
    setCurrentReceipt({
      id: null,
      ac_yr_id: 1,
        branch_id: userInfo?.role_id !== 1 ? userInfo?.branch_id : '', // AUTO-SET IF NOT ADMIN
      receipt_no: '',
      receipt_date: new Date().toISOString().split('T')[0],
      customer_id: '',
      receipt_type: 'advance',
      total_amount: 0,
      ref_no: '',
      remarks: '',
      details: []
    });
    setEditMode(false);
    setOpenDrawer(true);
   setCurrentDetail({
  ledger_type: 'BANK',
  payment_mode: 'CHEQUE',
  ledger_id: '',
  amount: 0,
  ref_no: '',
  ref_date: new Date().toISOString().split('T')[0]
});
    setEditingIndex(null);
  };

  const handleEditReceipt = async (receipt) => {
    try {
      const token = localStorage.getItem('token');
      const receiptId = receipt.receipt_id;
      
      const response = await fetch(`${API_BASE_URL}/api/sales_receipt/list_by_id/${receiptId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
   const result = await response.json();
const data = result.data || {};

const details = data.details || [];   // ✅ CORRECT PATH
const formattedDetails = details.map(detail => ({
  ledger_type: detail.ledger_type || 'BANK',
  ...(detail.ledger_type === 'BANK' && { payment_mode: detail.payment_mode || 'CHEQUE' }),
  ledger_id: detail.ledger_id,
  amount: Number(detail.amount),
  ref_no: detail.ref_no || '',
  ref_date: detail.ref_date
    ? detail.ref_date.split('T')[0]
    : new Date().toISOString().split('T')[0]
}));

        setCurrentReceipt({
          id: receiptId,
          ac_yr_id: data.ac_yr_id || 1,
           branch_id: data.branch_id || (userInfo?.role_id !== 1 ? userInfo?.branch_id : ''), // ADD THIS
          receipt_no: data.receipt_no || '',
          receipt_date: data.receipt_date ? data.receipt_date.split('T')[0] : new Date().toISOString().split('T')[0],
          customer_id: data.customer_id || '',
          receipt_type: data.receipt_type || 'advance',
          total_amount: parseFloat(data.total_amount) || 0,
          ref_no: data.ref_no || '',
          remarks: data.remarks || '',
          details: formattedDetails
        });
        
        setEditMode(true);
        setOpenDrawer(true);
    setCurrentDetail({
  ledger_type: 'BANK',
  payment_mode: 'CHEQUE',
  ledger_id: '',
  amount: 0,
  ref_no: '',
  ref_date: new Date().toISOString().split('T')[0]
});
        setEditingIndex(null);
      } else {
        showSnackbar('Failed to fetch receipt details', 'error');
      }
    } catch (error) {
      console.error('Error fetching receipt:', error);
      showSnackbar('Error loading receipt details', 'error');
    }
  };

  const handleDeleteClick = (receipt) => {
    setDeleteDialog({ 
      open: true, 
      receiptId: receipt.receipt_id,
      receiptNo: receipt.receipt_no || 'this receipt' 
    });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, receiptId: null, receiptNo: '' });
  };

  const handleDeleteReceipt = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/sales_receipt/delete/${deleteDialog.receiptId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Receipt deleted successfully', 'success');
        fetchReceipts();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Failed to delete receipt', 'error');
      }
    } catch (error) {
      console.error('Error deleting receipt:', error);
      showSnackbar('Error deleting receipt', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleAddDetail = () => {
    if (!currentDetail.ledger_id) {
      showSnackbar('Please select a ledger', 'error');
      return;
    }
    if (!currentDetail.amount || currentDetail.amount <= 0) {
      showSnackbar('Please enter a valid amount', 'error');
      return;
    }

    setCurrentReceipt({
      ...currentReceipt,
      details: [...currentReceipt.details, { ...currentDetail }]
    });
setCurrentDetail({
  ledger_type: 'BANK',
  payment_mode: 'CHEQUE',
  ledger_id: '',
  amount: 0,
  ref_no: '',
  ref_date: new Date().toISOString().split('T')[0]
});
    showSnackbar('Detail added successfully', 'success');
  };

  const handleEditDetail = (index) => {
    setCurrentDetail({ ...currentReceipt.details[index] });
    setEditingIndex(index);
  };

  const handleUpdateDetail = () => {
    if (!currentDetail.ledger_id) {
      showSnackbar('Please select a ledger', 'error');
      return;
    }
    if (!currentDetail.amount || currentDetail.amount <= 0) {
      showSnackbar('Please enter a valid amount', 'error');
      return;
    }

    const newDetails = [...currentReceipt.details];
    newDetails[editingIndex] = { ...currentDetail };
    setCurrentReceipt({ ...currentReceipt, details: newDetails });

  setCurrentDetail({
  ledger_type: 'BANK',
  payment_mode: 'CHEQUE',
  ledger_id: '',
  amount: 0,
  ref_no: '',
  ref_date: new Date().toISOString().split('T')[0]
});
    setEditingIndex(null);
    showSnackbar('Detail updated successfully', 'success');
  };

  const handleRemoveDetail = (index) => {
    const newDetails = currentReceipt.details.filter((_, i) => i !== index);
    setCurrentReceipt({ ...currentReceipt, details: newDetails });
  };

  // Calculate total amount
  useEffect(() => {
    const total = currentReceipt.details.reduce((sum, detail) => sum + parseFloat(detail.amount || 0), 0);
    setCurrentReceipt(prev => ({ ...prev, total_amount: total }));
  }, [currentReceipt.details]);

  const handleSubmit = async () => {
    if (!currentReceipt.receipt_no) {
      showSnackbar('Receipt number is required', 'error');
      return;
    }
    if (!currentReceipt.receipt_date) {
      showSnackbar('Receipt date is required', 'error');
      return;
    }
    if (!currentReceipt.customer_id) {
      showSnackbar('Customer is required', 'error');
      return;
    }
    if (currentReceipt.details.length === 0) {
      showSnackbar('At least one payment detail is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      const url = editMode 
        ? `${API_BASE_URL}/api/sales_receipt/update/${currentReceipt.id}`
        : `${API_BASE_URL}/api/sales_receipt/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const payload = {
        ac_yr_id: parseInt(currentReceipt.ac_yr_id),
        branch_id: parseInt(currentReceipt.branch_id), // ADD THIS
        receipt_no: currentReceipt.receipt_no,
        receipt_date: currentReceipt.receipt_date,
        customer_id: parseInt(currentReceipt.customer_id),
        receipt_type: currentReceipt.receipt_type,
        total_amount: parseFloat(currentReceipt.total_amount),
        ref_no: currentReceipt.ref_no,
        remarks: currentReceipt.remarks,
 details: currentReceipt.details.map(detail => ({
          ledger_type: detail.ledger_type,
          ...(detail.ledger_type === 'BANK' && { payment_mode: detail.payment_mode }),
          ledger_id: parseInt(detail.ledger_id),
          amount: parseFloat(detail.amount),
          ref_no: detail.ref_no,
          ref_date: detail.ref_date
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
          editMode ? 'Receipt updated successfully' : 'Receipt added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchReceipts();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting receipt:', error);
      showSnackbar('Error saving receipt', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReceipts = Array.isArray(receipts) 
    ? receipts.filter((receipt) => 
        receipt.receipt_no?.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.ref_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        receipt.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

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
                Sales Receipt
              </Typography>

              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2
              }}>
                <TextField
                  placeholder="Search receipts..."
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
                  onClick={handleAddReceipt}
                  size="medium"
                  sx={{
                    textTransform: 'none',
                    px: 2.5,
                    py: 0.75,
                    fontSize: '0.875rem',
                  }}
                >
                  Add Receipt
                </Button>
              </Box>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : filteredReceipts.length === 0 ? (
              <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  {searchQuery ? 'No receipts found matching your search' : 'No receipts available. Click "Add Receipt" to create one.'}
                </Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Receipt No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Customer</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Amount</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredReceipts.map((receipt, index) => (
                      <TableRow 
                        key={receipt.receipt_id || index}
                        sx={{ 
                          bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                          '&:hover': { bgcolor: '#f0f0f0' },
                          transition: 'background-color 0.2s'
                        }}
                      >
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{receipt.receipt_no || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{receipt.receipt_date || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{receipt.customer_name || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          {receiptTypes.find(t => t.value === receipt.receipt_type)?.label || receipt.receipt_type || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          ₹{parseFloat(receipt.total_amount || 0).toFixed(2)}
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Edit fontSize="small" />}
                              onClick={() => handleEditReceipt(receipt)}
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
                              onClick={() => handleDeleteClick(receipt)}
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
                {editMode ? 'Edit Sales Receipt' : 'Add New Sales Receipt'}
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
                        Receipt Information
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%' }}>
                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Receipt No *
                          </Typography>
                          <TextField
                            fullWidth
                            value={currentReceipt.receipt_no}
                            onChange={(e) => setCurrentReceipt({ ...currentReceipt, receipt_no: e.target.value })}
                            placeholder="Enter receipt number"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Receipt Date *
                          </Typography>
                          <TextField
                            type="date"
                            fullWidth
                            value={currentReceipt.receipt_date}
                            onChange={(e) => setCurrentReceipt({ ...currentReceipt, receipt_date: e.target.value })}
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>
{/* Add this after Receipt Type field */}
<Box sx={{ width: '100%' }}>
  <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
    Branch *
  </Typography>
  {userInfo?.role_id === 1 ? (
    // Admin - Show Dropdown
    <TextField
      select
      fullWidth
      value={currentReceipt.branch_id}
      onChange={(e) => setCurrentReceipt({ ...currentReceipt, branch_id: e.target.value })}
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
    // Non-admin - Show Read-only Branch Name
    <TextField
      fullWidth
      value={branches.find(b => b.branch_id === userInfo?.branch_id)?.branch_name || 'N/A'}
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
                            Customer *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentReceipt.customer_id}
                            onChange={(e) => setCurrentReceipt({ ...currentReceipt, customer_id: e.target.value })}
                            size="small"
                            SelectProps={{
                              native: true,
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          >
                         <option value="">Select Customer</option>
{customers.map((customer) => (
  <option key={customer.ledger_id} value={customer.ledger_id}>
    {customer.ledger_name}
  </option>
))}
                          </TextField>
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Receipt Type *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentReceipt.receipt_type}
                            onChange={(e) => setCurrentReceipt({ ...currentReceipt, receipt_type: e.target.value })}
                            size="small"
                            SelectProps={{
                              native: true,
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          >
                            {receiptTypes.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.label}
                              </option>
                            ))}
                          </TextField>
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Reference No
                          </Typography>
                          <TextField
                            fullWidth
                            value={currentReceipt.ref_no}
                            onChange={(e) => setCurrentReceipt({ ...currentReceipt, ref_no: e.target.value })}
                            placeholder="Enter reference number"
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
                            value={currentReceipt.remarks}
                            onChange={(e) => setCurrentReceipt({ ...currentReceipt, remarks: e.target.value })}
                            placeholder="Enter remarks"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Total Amount
                          </Typography>
                      <TextField
  fullWidth
  type="number"
  value={currentReceipt.total_amount}
  onChange={(e) => setCurrentReceipt({ ...currentReceipt, total_amount: parseFloat(e.target.value) || 0 })}
  size="small"
  placeholder="Auto-calculated or enter manually"
  sx={{ 
    '& .MuiOutlinedInput-root': { 
      borderRadius: '8px',
      bgcolor: '#f9f9f9'
    } 
  }}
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
                        Payment Details
                      </Typography>

                      <Box sx={{ mb: 3, px: 2, py: 2, width: '100%', border: '1px solid #e0e0e0', borderRadius: '8px', bgcolor: '#f9f9f9' }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                          
                          <Box sx={{ flex: '1 1 150px', minWidth: '120px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Ledger Type *
                            </Typography>
                          <TextField
  select
  fullWidth
  size="small"
  value={currentDetail.ledger_type}
  onChange={(e) => {
    const newType = e.target.value;
    setCurrentDetail({ 
      ...currentDetail, 
      ledger_type: newType,
      payment_mode: newType === 'BANK' ? 'CHEQUE' : '' // Clear or set default
    });
  }}
  SelectProps={{ native: true }}
  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
>
                              {ledgerTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                  {type.label}
                                </option>
                              ))}
                            </TextField>
                          </Box>

                     {currentDetail.ledger_type === 'BANK' && (
  <Box sx={{ flex: '1 1 150px', minWidth: '120px' }}>
    <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
      Payment Mode *
    </Typography>
 <TextField
  select
  fullWidth
  size="small"
  value={currentDetail.payment_mode}
  onChange={(e) => setCurrentDetail({ ...currentDetail, payment_mode: e.target.value })}
  SelectProps={{ native: true }}
  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
>
  <option value="">Select Payment Mode</option>
  {paymentModes.map((mode) => (
    <option key={mode.value} value={mode.value}>
      {mode.label}
    </option>
  ))}
</TextField>
  </Box>
)}
                          <Box sx={{ flex: '1 1 200px', minWidth: '150px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Ledger *
                            </Typography>
                            <TextField
                              select
                              fullWidth
                              size="small"
                              value={currentDetail.ledger_id}
                              onChange={(e) => setCurrentDetail({ ...currentDetail, ledger_id: e.target.value })}
                              SelectProps={{ native: true }}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            >
                              <option value="">Select Ledger</option>
                              {ledgers.map((ledger) => (
                                <option key={ledger.ledger_id} value={ledger.ledger_id}>
                                  {ledger.ledger_name}
                                </option>
                              ))}
                            </TextField>
                          </Box>

                          <Box sx={{ flex: '0 1 120px', minWidth: '100px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Amount *
                            </Typography>
                            <TextField
                              type="number"
                              fullWidth
                              size="small"
                              value={currentDetail.amount}
                              onChange={(e) => setCurrentDetail({ ...currentDetail, amount: e.target.value })}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                          </Box>

                          <Box sx={{ flex: '1 1 150px', minWidth: '120px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Ref No
                            </Typography>
                            <TextField
                              fullWidth
                              size="small"
                              value={currentDetail.ref_no}
                              onChange={(e) => setCurrentDetail({ ...currentDetail, ref_no: e.target.value })}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                          </Box>

                          <Box sx={{ flex: '1 1 150px', minWidth: '120px' }}>
                            <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                              Ref Date
                            </Typography>
                            <TextField
                              type="date"
                              fullWidth
                              size="small"
                              value={currentDetail.ref_date}
                              onChange={(e) => setCurrentDetail({ ...currentDetail, ref_date: e.target.value })}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            />
                          </Box>

                          <Box sx={{ flex: '0 0 auto' }}>
                            <Button
                              variant="contained"
                              startIcon={editingIndex !== null ? <Edit /> : <Add />}
                              onClick={editingIndex !== null ? handleUpdateDetail : handleAddDetail}
                              sx={{ height: '40px', textTransform: 'none', px: 3 }}
                            >
                              {editingIndex !== null ? 'Update' : 'Add'}
                            </Button>
                          </Box>

                        </Box>
                      </Box>

                      {currentReceipt.details.length > 0 && (
                        <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Ledger Type</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Payment Mode</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Ledger</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Amount</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Ref No</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Ref Date</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {currentReceipt.details.map((detail, index) => {
                                const ledger = ledgers.find(l => l.ledger_id == detail.ledger_id);
                                return (
                                  <TableRow key={index}>
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell>{detail.ledger_type}</TableCell>
                                    <TableCell>{detail.payment_mode}</TableCell>
                                    <TableCell>
                                      {ledger ? ledger.ledger_name : '-'}
                                    </TableCell>
                                    <TableCell>₹{parseFloat(detail.amount).toFixed(2)}</TableCell>
                                    <TableCell>{detail.ref_no || '-'}</TableCell>
                                    <TableCell>{detail.ref_date}</TableCell>
                                    <TableCell align="right">
                                      <IconButton
                                        size="small"
                                        onClick={() => handleEditDetail(index)}
                                        sx={{ color: '#1976d2', mr: 0.5 }}
                                      >
                                        <Edit fontSize="small" />
                                      </IconButton>
                                      <IconButton
                                        size="small"
                                        onClick={() => handleRemoveDetail(index)}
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

            <Box sx={{ 
              p: 2, 
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1.5,
              borderTop: '1px solid #e0e0e0'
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
            Delete Receipt
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.receiptNo}</strong>?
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
              onClick={handleDeleteReceipt} 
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