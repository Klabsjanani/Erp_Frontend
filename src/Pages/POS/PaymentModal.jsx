import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  TextField,
  Divider,
  IconButton,
  Checkbox,
  FormControlLabel,
  Paper,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Grid
} from '@mui/material';
import {
  Close,
  CreditCard,
  Money,
  QrCode2,
  CheckCircle,
  Delete,
} from '@mui/icons-material';
import { API_BASE_URL } from '../../api';


export default function PaymentModal({ open, onClose, cartItems, subtotal, tax, total, isEditMode = false, editSaleData = null, isFullscreen = false, onPaymentSuccess }) {
  const [selectedMethods, setSelectedMethods] = useState({
    cash: false,
    card: false,
    upi: false,
  });
  const [cashAmount, setCashAmount] = useState('');
  const [cardAmount, setCardAmount] = useState('');
  const [upiAmount, setUpiAmount] = useState('');
const [customerName, setCustomerName] = useState('');
const [customerPhone, setCustomerPhone] = useState('');
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
const [customerEmail, setCustomerEmail] = useState('');
  const totalPaid = 
    (selectedMethods.cash ? parseFloat(cashAmount) || 0 : 0) +
    (selectedMethods.card ? parseFloat(cardAmount) || 0 : 0) +
    (selectedMethods.upi ? parseFloat(upiAmount) || 0 : 0);

  const balance = totalPaid - total;
  const remaining = total - totalPaid;

  const handleMethodToggle = (method) => {
    setSelectedMethods(prev => ({
      ...prev,
      [method]: !prev[method]
    }));
  };
const handlePayment = async () => {
  setProcessing(true);
  setErrorMessage('');
  
  try {
    let response, result;
    
    if (isEditMode && editSaleData) {
      // UPDATE MODE - Use PUT API
      
      // Format invoice_date to YYYY-MM-DD only
      const formatDate = (dateString) => {
        if (!dateString) return new Date().toISOString().split('T')[0];
        const date = new Date(dateString);
        return date.toISOString().split('T')[0];
      };
      
      const updatePayload = {
        branch_id: editSaleData.branch_id || 1,
        invoice_no: editSaleData.invoice_no,
        invoice_date: formatDate(editSaleData.invoice_date), // ✅ Format date here
        hdr_gross_amount: subtotal,
        net_bill_amount: total,
        sales_items: cartItems.map(item => ({
          item_id: Number(item.product_id),
          batch_id: Number(item.batch_id) || 1,
          qty: Number(item.quantity),
          rate: Number(item.price),
          stock_status_id: 1,
          item_gross_amount: Number(item.price) * Number(item.quantity),
          item_net_amount: Number(item.price) * Number(item.quantity) * 1.18
        }))
      };

      const token = localStorage.getItem('token');
      response = await fetch(`${API_BASE_URL}/api/pos/update/${editSaleData.sales_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify(updatePayload)
      });
      
      result = await response.json();
      
    } else {
      // ADD MODE - Use POST API (existing code)
      const invoiceNo = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      
      const salesPayload = {
        branch_id: 1,
        invoice_no: invoiceNo,
        invoice_date: new Date().toISOString().split('T')[0], // Already correct format
        hdr_gross_amount: subtotal,
        net_bill_amount: total,
        sales_items: cartItems.map(item => ({
          item_id: Number(item.product_id),
          batch_id: Number(item.batch_id) || 1,
          qty: Number(item.quantity),
          rate: Number(item.price),
          stock_status_id: 1,
          item_gross_amount: Number(item.price) * Number(item.quantity),
          item_net_amount: Number(item.price) * Number(item.quantity) * 1.18
        }))
      };

      const token = localStorage.getItem('token');
      response = await fetch(`${API_BASE_URL}/api/pos/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token
        },
        body: JSON.stringify(salesPayload)
      });
      
      result = await response.json();
    }

    if (!response.ok) {
      throw new Error(result.message || 'Payment failed');
    }
    
// Success
setProcessing(false);
setPaymentSuccess(true);
if (onPaymentSuccess) onPaymentSuccess();
// Don't auto-close - wait for user to click "New Order"
    
  } catch (error) {
    setProcessing(false);
    console.error('Payment error:', error);
    setErrorMessage(error.message || 'Payment failed. Please try again.');
  }
};

  const handleClose = (isSuccess = false) => {
    // Pass customer data along with success flag
    const orderData = isSuccess ? {
      customerName,
      customerPhone,
      paymentMethods: selectedMethods,
      totalPaid,
      balance,
    } : null;
    
    // Reset all fields
    setSelectedMethods({ cash: false, card: false, upi: false });
    setCashAmount('');
    setCardAmount('');
    setUpiAmount('');
    setCustomerName('');
    setCustomerPhone('');
    setPaymentSuccess(false);
    
    onClose(isSuccess, orderData); // Pass success flag and order data to parent
  };

const isPaymentValid = () => {
  if (!selectedMethods.cash && !selectedMethods.card && !selectedMethods.upi) return false;
  if (totalPaid < total) return false;
  return true;
};
return paymentSuccess && isFullscreen ? (
  // FULLSCREEN SUCCESS VIEW
  <Box sx={{ display: 'flex', height: '100vh', width: '100%' }}>
    {/* LEFT SIDE - Success Actions */}
<Box sx={{ width: '50%', display: 'flex', flexDirection: 'column', borderRight: '1px solid #e0e0e0' }}>
      {/* Success Header */}
      <Box sx={{ p: 4, textAlign: 'center', bgcolor: '#e8f5e9' }}>
        <CheckCircle sx={{ fontSize: 100, color: '#2e7d32', mb: 2 }} />
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1, color: '#2e7d32' }}>
          Payment Successful
        </Typography>
        <Typography variant="h3" sx={{ fontWeight: 700, color: '#2e7d32' }}>
          ₹{total.toFixed(2)}
        </Typography>
        {balance > 0 && (
          <Box sx={{ mt: 3, p: 2, bgcolor: '#fff3cd', borderRadius: '8px', maxWidth: 400, mx: 'auto' }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#856404' }}>
              Balance to Return: ₹{balance.toFixed(2)}
            </Typography>
          </Box>
        )}
      </Box>

      <Box sx={{ flex: 1, p: 4 }}>
        {/* Print Button */}
        <Button
          variant="outlined"
          fullWidth
          size="large"
          onClick={() => window.print()}
          sx={{
            mb: 3,
            py: 1.5,
            fontSize: '1.1rem',
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          🖨️ Print Full Receipt
        </Button>


      </Box>

      {/* New Order Button */}
      <Box sx={{ p: 3, borderTop: '1px solid #e0e0e0' }}>
        <Button
          variant="contained"
          fullWidth
          size="large"
          onClick={() => handleClose(true)}
          sx={{
            textTransform: 'none',
            py: 1.5,
            fontSize: '1.1rem',
            fontWeight: 600,
            bgcolor: '#9c27b0',
            '&:hover': { bgcolor: '#7b1fa2' },
          }}
        >
          New Order
        </Button>
      </Box>
    </Box>
{/* RIGHT SIDE - Receipt Preview */}
  <Box className="receipt-print" sx={{ width: '50%', overflowY: 'auto', p: 4, bgcolor: '#f5f5f5' }}>
   <Paper sx={{ p: 2, width: '80mm', mx: 'auto' }}>
        <Box sx={{ fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.4 }}>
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
            <span>{editSaleData?.invoice_no || `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`}</span>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span>Date</span>
            <span>{new Date().toLocaleString('en-GB', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            })}</span>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span>Cashier</span>
            <span>{customerName || 'Walk-in Customer'}</span>
          </Box>

          <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

          {/* Items Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 'bold' }}>
            <span style={{ flex: 1 }}>Item</span>
            <span style={{ width: '40px', textAlign: 'right' }}>Qty</span>
            <span style={{ width: '70px', textAlign: 'right' }}>Amt</span>
          </Box>

          {/* Items */}
          {cartItems.map((item, idx) => (
            <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span style={{ flex: 1 }}>{item.product_name}</span>
              <span style={{ width: '40px', textAlign: 'right' }}>{parseFloat(item.quantity).toFixed(0)}</span>
              <span style={{ width: '70px', textAlign: 'right' }}>{(item.price * item.quantity).toFixed(2)}</span>
            </Box>
          ))}

          <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

          {/* Totals */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span>Sub Total</span>
            <span>{subtotal.toFixed(2)}</span>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span>CGST 9%</span>
            <span>{(tax / 2).toFixed(2)}</span>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span>SGST 9%</span>
            <span>{(tax / 2).toFixed(2)}</span>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'bold', mt: 0.5 }}>
            <span>NET AMOUNT</span>
            <span>{total.toFixed(2)}</span>
          </Box>

          <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

          {/* Payment Methods */}
          {selectedMethods.cash && cashAmount && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span>Cash</span>
              <span>{parseFloat(cashAmount).toFixed(2)}</span>
            </Box>
          )}
          {selectedMethods.card && cardAmount && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span>Card</span>
              <span>{parseFloat(cardAmount).toFixed(2)}</span>
            </Box>
          )}
          {selectedMethods.upi && upiAmount && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span>UPI</span>
              <span>{parseFloat(upiAmount).toFixed(2)}</span>
            </Box>
          )}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span>Balance</span>
            <span>{balance > 0 ? balance.toFixed(2) : '0.00'}</span>
          </Box>

          <Typography sx={{ borderTop: '1px dashed #000', my: 0.5 }}></Typography>

          {/* Footer */}
          <Box sx={{ textAlign: 'center', mt: 1 }}>
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 'bold' }}>
              *** THANK YOU VISIT AGAIN ***
            </Typography>
            <Typography sx={{ fontSize: '0.65rem', mt: 0.3 }}>
              GSTIN: 33ABCDE1234F1Z5
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  </Box>
) : (
  // ORIGINAL MODAL VIEW (before payment success)
  <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
    {errorMessage && (
      <Alert severity="error" sx={{ m: 2, borderRadius: '8px' }}>
        {errorMessage}
      </Alert>
    )}
    
    {/* Rest of your original modal code stays the same... */}
    {/* Header */}
    <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="h6" sx={{ fontWeight: 600 }}>
        Payment
      </Typography>
      <IconButton onClick={() => handleClose(false)} size="small">
        <Close />
      </IconButton>
    </Box>

    {/* Content - Scrollable */}
        <Box sx={{ flex: 1, overflowY: 'auto', p: 3 }}>
          {/* Customer Details */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
              Customer Details
            </Typography>
            <TextField
              label="Customer Name"
              fullWidth
              size="small"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              sx={{
                mb: 1.5,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                }
              }}
            />
            <TextField
              label="Phone Number"
              fullWidth
              size="small"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                }
              }}
            />
          </Box>

          {/* Payment Methods */}
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
            Payment Methods
          </Typography>

          {/* Cash Payment */}
          <Paper 
            sx={{ 
              p: 2, 
              mb: 2, 
              border: selectedMethods.cash ? '2px solid #2e7d32' : '1px solid #e0e0e0',
              cursor: 'pointer',
              '&:hover': {
                bgcolor: '#f5f5f5',
              }
            }}
            onClick={() => handleMethodToggle('cash')}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedMethods.cash}
                  icon={<Money />}
                  checkedIcon={<Money sx={{ color: '#2e7d32' }} />}
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ fontWeight: 600 }}>Cash</Typography>
                </Box>
              }
              onClick={(e) => e.stopPropagation()}
            />
            {selectedMethods.cash && (
              <TextField
                label="Cash Amount"
                fullWidth
                type="number"
                size="small"
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  mt: 1,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
                }}
              />
            )}
          </Paper>

          {/* Card Payment */}
          <Paper 
            sx={{ 
              p: 2, 
              mb: 2, 
              border: selectedMethods.card ? '2px solid #1976d2' : '1px solid #e0e0e0',
              cursor: 'pointer',
              '&:hover': {
                bgcolor: '#f5f5f5',
              }
            }}
            onClick={() => handleMethodToggle('card')}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedMethods.card}
                  icon={<CreditCard />}
                  checkedIcon={<CreditCard sx={{ color: '#1976d2' }} />}
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ fontWeight: 600 }}>Card</Typography>
                </Box>
              }
              onClick={(e) => e.stopPropagation()}
            />
            {selectedMethods.card && (
              <TextField
                label="Card Amount"
                fullWidth
                type="number"
                size="small"
                value={cardAmount}
                onChange={(e) => setCardAmount(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  mt: 1,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
                }}
              />
            )}
          </Paper>

          {/* UPI Payment */}
          <Paper 
            sx={{ 
              p: 2, 
              mb: 2, 
              border: selectedMethods.upi ? '2px solid #9c27b0' : '1px solid #e0e0e0',
              cursor: 'pointer',
              '&:hover': {
                bgcolor: '#f5f5f5',
              }
            }}
            onClick={() => handleMethodToggle('upi')}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={selectedMethods.upi}
                  icon={<QrCode2 />}
                  checkedIcon={<QrCode2 sx={{ color: '#9c27b0' }} />}
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography sx={{ fontWeight: 600 }}>UPI</Typography>
                </Box>
              }
              onClick={(e) => e.stopPropagation()}
            />
            {selectedMethods.upi && (
              <TextField
                label="UPI Amount"
                fullWidth
                type="number"
                size="small"
                value={upiAmount}
                onChange={(e) => setUpiAmount(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  mt: 1,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
                }}
              />
            )}
          </Paper>

          {/* Payment Summary */}
          <Paper sx={{ p: 2, bgcolor: '#e3f2fd', border: '1px solid #90caf9' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Bill Amount:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                ₹{total.toFixed(2)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>Total Paid:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: totalPaid >= total ? '#2e7d32' : '#d32f2f' }}>
                ₹{totalPaid.toFixed(2)}
              </Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            {totalPaid >= total ? (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body1" sx={{ fontWeight: 700 }}>Balance:</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                  ₹{balance.toFixed(2)}
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body1" sx={{ fontWeight: 700 }}>Remaining:</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: '#d32f2f' }}>
                  ₹{remaining.toFixed(2)}
                </Typography>
              </Box>
            )}
          </Paper>

          {totalPaid > 0 && totalPaid < total && (
            <Alert severity="warning" sx={{ mt: 2, borderRadius: '8px' }}>
              Insufficient payment! Need ₹{remaining.toFixed(2)} more
            </Alert>
          )}

          {balance > 0 && (
            <Alert severity="success" sx={{ mt: 2, borderRadius: '8px' }}>
              Balance to return: ₹{balance.toFixed(2)}
            </Alert>
          )}
        </Box>
    {/* Footer - Buttons */}
    <Box sx={{ p: 2, borderTop: '1px solid #e0e0e0', display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
      <Button
        onClick={() => handleClose(false)}
        variant="outlined"
        size="medium"
        sx={{
          textTransform: 'none',
          px: 3,
        }}
      >
        Cancel
      </Button>

      <Button
        onClick={handlePayment}
        variant="contained"
        size="medium"
        disabled={!isPaymentValid() || processing || cartItems.length === 0}
        sx={{
          textTransform: 'none',
          px: 3,
        }}
      >
        {processing 
          ? 'Processing...' 
          : isEditMode 
            ? `Update Payment ₹${total.toFixed(2)}` 
            : `Confirm Payment ₹${total.toFixed(2)}`
        }
      </Button>
    </Box>
  </Box>
);
}