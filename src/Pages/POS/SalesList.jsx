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
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Print as PrintIcon,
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

export default function SalesList() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, salesId: null, invoiceNo: '' });
  const [printDialog, setPrintDialog] = useState({ open: false, saleData: null });
  const [loadingPrint, setLoadingPrint] = useState(false);
const handleAddSale = () => {
  window.location.href = '/pos';
  // OR if using React Router (recommended):
  // navigate('/pos');
};
  // Fetch all sales
  const fetchSales = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/pos/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          setSales(result.data);
        } else if (Array.isArray(result.data)) {
          setSales(result.data);
        } else {
          setSales([]);
        }
      } else {
        setSales([]);
        showSnackbar('Failed to fetch sales', 'error');
      }
    } catch (error) {
      console.error('Error fetching sales:', error);
      setSales([]);
      showSnackbar('Error loading sales', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };


  const handleEditSale = async (sale) => {
    // Navigate to POS page with sale_id parameter
    window.location.href = `/pos?edit=${sale.sales_id}`;
    // OR if using React Router:
    // navigate(`/pos?edit=${sale.sales_id}`);
  };

  const handlePrintSale = async (sale) => {
    setLoadingPrint(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/pos/list_by_id/${sale.sales_id}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setPrintDialog({ open: true, saleData: result.data });
        } else {
          showSnackbar('Failed to load sale details', 'error');
        }
      } else {
        showSnackbar('Failed to load sale details', 'error');
      }
    } catch (error) {
      console.error('Error fetching sale details:', error);
      showSnackbar('Error loading sale details', 'error');
    } finally {
      setLoadingPrint(false);
    }
  };

  const handleClosePrintDialog = () => {
    setPrintDialog({ open: false, saleData: null });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDeleteClick = (sale) => {
    setDeleteDialog({ 
      open: true, 
      salesId: sale.sales_id,
      invoiceNo: sale.invoice_no || 'this sale' 
    });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, salesId: null, invoiceNo: '' });
  };

  const handleDeleteSale = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/pos/delete/${deleteDialog.salesId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Sale deleted successfully', 'success');
        fetchSales();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Failed to delete sale', 'error');
      }
    } catch (error) {
      console.error('Error deleting sale:', error);
      showSnackbar('Error deleting sale', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatAmount = (amount) => {
    return parseFloat(amount || 0).toFixed(2);
  };

  const filteredSales = Array.isArray(sales) 
    ? sales.filter((sale) => 
        sale.invoice_no?.toString().toLowerCase().includes(searchQuery.toLowerCase()) ||
        sale.created_by?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <ThemeProvider theme={lightTheme}>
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
            Sales List
          </Typography>

          <Box sx={{ 
  display: 'flex', 
  flexDirection: { xs: 'column', sm: 'row' },
  justifyContent: 'space-between', 
  alignItems: { xs: 'stretch', sm: 'center' },
  gap: 2
}}>
  <TextField
    placeholder="Search sales..."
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
  
  {/* ADD THIS BUTTON */}
  <Button
    variant="contained"
    startIcon={<Add />}
    onClick={handleAddSale}
    sx={{
      textTransform: 'none',
      bgcolor: '#1976d2',
      color: 'white',
      px: 3,
      py: 1,
      borderRadius: '8px',
      fontWeight: 500,
      '&:hover': {
        bgcolor: '#1565c0',
      }
    }}
  >
    Add Sales
  </Button>
</Box>
        </Box>

        {/* Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredSales.length === 0 ? (
          <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
            <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {searchQuery ? 'No sales found matching your search' : 'No sales available. Click "Add Sale" to create one.'}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Invoice No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Invoice Date</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Gross Amount</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Net Amount</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSales.map((sale, index) => (
                  <TableRow 
                    key={sale.sales_id || index}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{sale.invoice_no || '-'}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{formatDate(sale.invoice_date)}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>₹{formatAmount(sale.hdr_gross_amount)}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>₹{formatAmount(sale.net_bill_amount)}</TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Edit fontSize="small" />}
                          onClick={() => handleEditSale(sale)}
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
                          startIcon={<PrintIcon fontSize="small" />}
                          onClick={() => handlePrintSale(sale)}
                          disabled={loadingPrint}
                          sx={{
                            textTransform: 'none',
                            color: '#2e7d32',
                            borderColor: '#2e7d32',
                            fontSize: { xs: '0.7rem', sm: '0.75rem' },
                            px: { xs: 1, sm: 1.5 },
                            py: 0.5,
                            '&:hover': {
                              bgcolor: '#e8f5e9',
                              borderColor: '#2e7d32',
                            }
                          }}
                        >
                          Print
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Delete fontSize="small" />}
                          onClick={() => handleDeleteClick(sale)}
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

        {/* Print Dialog */}
        <Dialog 
          open={printDialog.open} 
          onClose={handleClosePrintDialog} 
          maxWidth="sm" 
          fullWidth
          PaperProps={{
            sx: { borderRadius: '12px', m: 2 }
          }}
        >
          <DialogTitle sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            POS Receipt
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 3 }}>
            {printDialog.saleData && (
<Box sx={{ fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.4, whiteSpace: 'pre' }}>
  {/* Store Header */}
  <Box sx={{ textAlign: 'center', mb: 1 }}>
    <Typography sx={{ fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '0.1em' }}>
      SUPER MARKET
    </Typography>
    <Typography sx={{ fontSize: '0.75rem' }}>No.12, Main Road</Typography>
    <Typography sx={{ fontSize: '0.75rem' }}>Chennai - 600001</Typography>
    <Typography sx={{ fontSize: '0.75rem' }}>PH: 9876543210</Typography>
  </Box>

  <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

  {/* Bill Info */}
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
    <span>Bill No</span>
    <span>{printDialog.saleData.invoice_no}</span>
  </Box>
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
    <span>Date</span>
    <span>{formatDateTime(printDialog.saleData.invoice_date)}</span>
  </Box>
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
    <span>Cashier</span>
    <span>{printDialog.saleData.created_by_name || 'Admin'}</span>
  </Box>

  <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

  {/* Items Header */}
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 'bold' }}>
    <span style={{ flex: 1 }}>Item</span>
    <span style={{ width: '40px', textAlign: 'right' }}>Qty</span>
    <span style={{ width: '70px', textAlign: 'right' }}>Amt</span>
  </Box>

  {/* Items */}
  {printDialog.saleData.sales_items?.map((item, idx) => (
    <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
      <span style={{ flex: 1 }}>{item.product_name}</span>
      <span style={{ width: '40px', textAlign: 'right' }}>{parseFloat(item.qty).toFixed(0)}</span>
      <span style={{ width: '70px', textAlign: 'right' }}>{formatAmount(item.item_net_amount)}</span>
    </Box>
  ))}

  <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

  {/* Totals */}
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
    <span>Sub Total</span>
    <span>{formatAmount(printDialog.saleData.hdr_gross_amount)}</span>
  </Box>
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
    <span>CGST 2.5%</span>
    <span>{formatAmount(parseFloat(printDialog.saleData.hdr_tax_amount || 0) / 2)}</span>
  </Box>
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
    <span>SGST 2.5%</span>
    <span>{formatAmount(parseFloat(printDialog.saleData.hdr_tax_amount || 0) / 2)}</span>
  </Box>
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'bold', mt: 0.5 }}>
    <span>NET AMOUNT</span>
    <span>{formatAmount(printDialog.saleData.net_bill_amount)}</span>
  </Box>

  <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

  {/* Payment */}
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
    <span>Cash</span>
    <span>{formatAmount(printDialog.saleData.pos_cash_amount || 0)}</span>
  </Box>
  <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
    <span>Balance</span>
    <span>
      {formatAmount(
        parseFloat(printDialog.saleData.pos_cash_amount || 0) - 
        parseFloat(printDialog.saleData.net_bill_amount || 0)
      )}
    </span>
  </Box>

  <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

  {/* Footer */}
  <Box sx={{ textAlign: 'center', mt: 1 }}>
    <Typography sx={{ fontSize: '0.7rem', fontWeight: 'bold' }}>
      *** THANK YOU VISIT AGAIN ***
    </Typography>
    <Typography sx={{ fontSize: '0.65rem', mt: 0.3 }}>
      GSTIN: {printDialog.saleData.gstin || '33ABCDE1234F1Z5'}
    </Typography>
  </Box>
</Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button 
              onClick={handleClosePrintDialog}
              variant="outlined"
              size="small"
              sx={{
                textTransform: 'none',
                px: 2
              }}
            >
              Close
            </Button>
            <Button 
              onClick={handlePrint} 
              variant="contained" 
              startIcon={<PrintIcon />}
              size="small"
              sx={{
                textTransform: 'none',
                px: 2
              }}
            >
              Print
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
            Delete Sale
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.invoiceNo}</strong>?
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
              onClick={handleDeleteSale} 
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
