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

export default function PurchasePayment() {
  const [payments, setPayments] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [branches, setBranches] = useState([]);
  const [ledgers, setLedgers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentDetail, setCurrentDetail] = useState({
    ledger_type: 'BANK',
    payment_mode: 'CHEQUE',
    ledger_id: '',
    amount: 0,
    ref_no: '',
    ref_date: new Date().toISOString().split('T')[0]
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [currentPayment, setCurrentPayment] = useState({
    id: null,
    ac_yr_id: 1,
    payment_no: '',
    payment_date: new Date().toISOString().split('T')[0],
    vendor_id: '',
    branch_id: '',
    payment_type: 'advance',
    total_amount: 0,
    ref_no: '',
    trn_status: 'DRAFT',
    remarks: '',
    details: []
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, paymentId: null, paymentNo: '' });

  const paymentTypes = [
    { value: 'advance', label: 'Advance' },
    { value: 'on_account', label: 'On Account' }
  ];

  const statusTypes = [
    { value: 'DRAFT', label: 'Draft' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'PAID', label: 'Paid' },
    { value: 'CANCELLED', label: 'Cancelled' }
  ];

  const paymentModes = [
    { value: 'CHEQUE', label: 'Cheque' },
    { value: 'CREDIT CARD', label: 'Credit Card' },
    { value: 'DEBIT CARD', label: 'Debit Card' },
    { value: 'DEMAND DRAFT', label: 'Demand Draft' },
    { value: 'UPI', label: 'UPI' },
    { value: 'NEFT', label: 'NEFT' },
    { value: 'RTGS', label: 'RTGS' }
  ];

  const ledgerTypes = [
    { value: 'CASH', label: 'Cash' },
    { value: 'BANK', label: 'Bank' },
    { value: 'TDS', label: 'TDS' }
  ];

  // Fetch all payments
  const fetchPayments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/purchase_payment/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setPayments(data);
        } else if (data.data && Array.isArray(data.data)) {
          setPayments(data.data);
        } else {
          setPayments([]);
        }
      } else {
        setPayments([]);
        showSnackbar('Failed to fetch payments', 'error');
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      setPayments([]);
      showSnackbar('Error loading payments', 'error');
    } finally {
      setLoading(false);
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
        const vendorData = data.data || [];
        setVendors(Array.isArray(vendorData) ? vendorData : []);
      }
    } catch (error) {
      console.error('Error fetching vendors:', error);
      setVendors([]);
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
    fetchPayments();
    fetchVendors();
    fetchBranches();
    fetchLedgers();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddPayment = () => {
    setCurrentPayment({
      id: null,
      ac_yr_id: 1,
      payment_no: '',
      payment_date: new Date().toISOString().split('T')[0],
      vendor_id: '',
      branch_id: '',
      payment_type: 'advance',
      total_amount: 0,
      ref_no: '',
      trn_status: 'DRAFT',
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

  const handleEditPayment = async (payment) => {
    try {
      const token = localStorage.getItem('token');
      const paymentId = payment.payment_id;
      
      const response = await fetch(`${API_BASE_URL}/api/purchase_payment/list_by_id/${paymentId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        const data = result.data || {};

        const details = data.details || [];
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

        setCurrentPayment({
          id: paymentId,
          ac_yr_id: data.ac_yr_id || 1,
          payment_no: data.payment_no || '',
          payment_date: data.payment_date ? data.payment_date.split('T')[0] : new Date().toISOString().split('T')[0],
          vendor_id: data.vendor_id || '',
          branch_id: data.branch_id || '',
          payment_type: data.payment_type || 'advance',
          total_amount: parseFloat(data.total_amount) || 0,
          ref_no: data.ref_no || '',
          trn_status: data.trn_status || 'DRAFT',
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
        showSnackbar('Failed to fetch payment details', 'error');
      }
    } catch (error) {
      console.error('Error fetching payment:', error);
      showSnackbar('Error loading payment details', 'error');
    }
  };

  const handleDeleteClick = (payment) => {
    setDeleteDialog({ 
      open: true, 
      paymentId: payment.payment_id,
      paymentNo: payment.payment_no || 'this payment' 
    });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, paymentId: null, paymentNo: '' });
  };

  const handleDeletePayment = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/purchase_payment/delete/${deleteDialog.paymentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Payment deleted successfully', 'success');
        fetchPayments();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Failed to delete payment', 'error');
      }
    } catch (error) {
      console.error('Error deleting payment:', error);
      showSnackbar('Error deleting payment', 'error');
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

    setCurrentPayment({
      ...currentPayment,
      details: [...currentPayment.details, { ...currentDetail }]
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
    setCurrentDetail({ ...currentPayment.details[index] });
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

    const newDetails = [...currentPayment.details];
    newDetails[editingIndex] = { ...currentDetail };
    setCurrentPayment({ ...currentPayment, details: newDetails });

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
    const newDetails = currentPayment.details.filter((_, i) => i !== index);
    setCurrentPayment({ ...currentPayment, details: newDetails });
  };

  // Calculate total amount
  useEffect(() => {
    const total = currentPayment.details.reduce((sum, detail) => sum + parseFloat(detail.amount || 0), 0);
    setCurrentPayment(prev => ({ ...prev, total_amount: total }));
  }, [currentPayment.details]);

  const handleSubmit = async () => {
    if (!currentPayment.payment_no) {
      showSnackbar('Payment number is required', 'error');
      return;
    }
    if (!currentPayment.payment_date) {
      showSnackbar('Payment date is required', 'error');
      return;
    }
    if (!currentPayment.vendor_id) {
      showSnackbar('Vendor is required', 'error');
      return;
    }
    if (!currentPayment.branch_id) {
      showSnackbar('Branch is required', 'error');
      return;
    }
    if (currentPayment.details.length === 0) {
      showSnackbar('At least one payment detail is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      const url = editMode 
        ? `${API_BASE_URL}/api/purchase_payment/update/${currentPayment.id}`
        : `${API_BASE_URL}/api/purchase_payment/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const payload = {
        ac_yr_id: parseInt(currentPayment.ac_yr_id),
        payment_no: currentPayment.payment_no,
        payment_date: currentPayment.payment_date,
        vendor_id: parseInt(currentPayment.vendor_id),
        branch_id: parseInt(currentPayment.branch_id),
        payment_type: currentPayment.payment_type,
        total_amount: parseFloat(currentPayment.total_amount),
        ref_no: currentPayment.ref_no,
        trn_status: currentPayment.trn_status,
        remarks: currentPayment.remarks,
      details: currentPayment.details.map(detail => ({
  ledger_type: detail.ledger_type,
  payment_mode: detail.ledger_type === 'BANK' ? detail.payment_mode : "null",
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
          editMode ? 'Payment updated successfully' : 'Payment added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchPayments();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting payment:', error);
      showSnackbar('Error saving payment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPayments = Array.isArray(payments) 
    ? payments.filter((payment) => 
        payment.payment_no?.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
        payment.ref_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        payment.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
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
                Purchase Payment
              </Typography>

              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2
              }}>
                <TextField
                  placeholder="Search payments..."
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
                  onClick={handleAddPayment}
                  size="medium"
                  sx={{
                    textTransform: 'none',
                    px: 2.5,
                    py: 0.75,
                    fontSize: '0.875rem',
                  }}
                >
                  Add Payment
                </Button>
              </Box>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : filteredPayments.length === 0 ? (
              <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  {searchQuery ? 'No payments found matching your search' : 'No payments available. Click "Add Payment" to create one.'}
                </Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Payment No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Vendor</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Amount</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredPayments.map((payment, index) => (
                      <TableRow 
                        key={payment.payment_id || index}
                        sx={{ 
                          bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                          '&:hover': { bgcolor: '#f0f0f0' },
                          transition: 'background-color 0.2s'
                        }}
                      >
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{payment.payment_no || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{payment.payment_date || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{payment.vendor_name || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          {paymentTypes.find(t => t.value === payment.payment_type)?.label || payment.payment_type || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          {statusTypes.find(s => s.value === payment.trn_status)?.label || payment.trn_status || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          ₹{parseFloat(payment.total_amount || 0).toFixed(2)}
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Edit fontSize="small" />}
                              onClick={() => handleEditPayment(payment)}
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
                              onClick={() => handleDeleteClick(payment)}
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
                {editMode ? 'Edit Purchase Payment' : 'Add New Purchase Payment'}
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
                        Payment Information
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%' }}>
                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Payment No *
                          </Typography>
                          <TextField
                            fullWidth
                            value={currentPayment.payment_no}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, payment_no: e.target.value })}
                            placeholder="Enter payment number"
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Payment Date *
                          </Typography>
                          <TextField
                            type="date"
                            fullWidth
                            value={currentPayment.payment_date}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, payment_date: e.target.value })}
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
                            value={currentPayment.vendor_id}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, vendor_id: e.target.value })}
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
                            value={currentPayment.branch_id}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, branch_id: e.target.value })}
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
                            Payment Type *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentPayment.payment_type}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, payment_type: e.target.value })}
                            size="small"
                            SelectProps={{
                              native: true,
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          >
                            {paymentTypes.map((type) => (
                              <option key={type.value} value={type.value}>
                                {type.label}
                              </option>
                            ))}
                          </TextField>
                        </Box>

                        <Box sx={{ width: '100%' }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Status *
                          </Typography>
                          <TextField
                            select
                            fullWidth
                            value={currentPayment.trn_status}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, trn_status: e.target.value })}
                            size="small"
                            SelectProps={{
                              native: true,
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          >
                            {statusTypes.map((status) => (
                              <option key={status.value} value={status.value}>
                                {status.label}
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
                            value={currentPayment.ref_no}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, ref_no: e.target.value })}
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
                            value={currentPayment.remarks}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, remarks: e.target.value })}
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
                            value={currentPayment.total_amount}
                            onChange={(e) => setCurrentPayment({ ...currentPayment, total_amount: parseFloat(e.target.value) || 0 })}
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
                                  payment_mode: newType === 'BANK' ? 'CHEQUE' : ''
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

                      {currentPayment.details.length > 0 && (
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
                              {currentPayment.details.map((detail, index) => {
                                const ledger = ledgers.find(l => l.ledger_id == detail.ledger_id);
                                return (
                                  <TableRow key={index}>
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell>{detail.ledger_type}</TableCell>
                                    <TableCell>{detail.payment_mode || '-'}</TableCell>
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
            Delete Payment
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.paymentNo}</strong>?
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
              onClick={handleDeletePayment} 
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