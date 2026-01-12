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
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Paper,
  Alert,
} from '@mui/material';
import {
  Close,
  CreditCard,
  AccountBalance,
  Money,
  QrCode2,
  CheckCircle,
} from '@mui/icons-material';

export default function PaymentModal({ open, onClose, cartItems, subtotal, tax, total }) {
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashReceived, setCashReceived] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [upiId, setUpiId] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const changeAmount = cashReceived ? (parseFloat(cashReceived) - total).toFixed(2) : '0.00';

  const handlePayment = () => {
    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      setPaymentSuccess(true);
      
      // Reset after 2 seconds and close
      setTimeout(() => {
        handleClose();
      }, 2000);
    }, 1500);
  };

  const handleClose = () => {
    // Reset all fields
    setPaymentMethod('cash');
    setCashReceived('');
    setCardNumber('');
    setUpiId('');
    setTransactionId('');
    setCustomerName('');
    setCustomerPhone('');
    setPaymentSuccess(false);
    onClose();
  };

  const isPaymentValid = () => {
    if (!customerName.trim()) return false;
    
    switch (paymentMethod) {
      case 'cash':
        return parseFloat(cashReceived) >= total;
      case 'card':
        return cardNumber.length >= 4;
      case 'upi':
        return upiId.trim().length > 0 && transactionId.trim().length > 0;
      case 'netbanking':
        return transactionId.trim().length > 0;
      default:
        return false;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { borderRadius: '12px' }
      }}
    >
      {paymentSuccess ? (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <CheckCircle sx={{ fontSize: 80, color: '#2e7d32', mb: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
            Payment Successful!
          </Typography>
          <Typography color="text.secondary">
            Order has been processed successfully
          </Typography>
        </Box>
      ) : (
        <>
          <DialogTitle sx={{ fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Payment
            <IconButton onClick={handleClose} size="small">
              <Close />
            </IconButton>
          </DialogTitle>
          <Divider />
          
          <DialogContent sx={{ p: 3 }}>
            {/* Order Summary */}
            <Paper sx={{ p: 2, mb: 3, bgcolor: '#f5f5f5', border: '1px solid #e0e0e0' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
                Order Summary
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2">Items ({cartItems.length}):</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  ₹{subtotal.toFixed(2)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2">Tax (18%):</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  ₹{tax.toFixed(2)}
                </Typography>
              </Box>
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Total Amount:
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                  ₹{total.toFixed(2)}
                </Typography>
              </Box>
            </Paper>

            {/* Customer Details */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5 }}>
                Customer Details
              </Typography>
              <TextField
                label="Customer Name"
                fullWidth
                required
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

            {/* Payment Method Selection */}
            <FormControl component="fieldset" sx={{ width: '100%', mb: 2 }}>
              <FormLabel component="legend" sx={{ fontWeight: 600, color: '#1a1a1a', mb: 1 }}>
                Payment Method
              </FormLabel>
              <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <Paper sx={{ p: 1.5, mb: 1, border: paymentMethod === 'cash' ? '2px solid #1976d2' : '1px solid #e0e0e0' }}>
                  <FormControlLabel
                    value="cash"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Money sx={{ color: '#2e7d32' }} />
                        <Typography sx={{ fontWeight: 500 }}>Cash</Typography>
                      </Box>
                    }
                  />
                </Paper>

                <Paper sx={{ p: 1.5, mb: 1, border: paymentMethod === 'card' ? '2px solid #1976d2' : '1px solid #e0e0e0' }}>
                  <FormControlLabel
                    value="card"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CreditCard sx={{ color: '#1976d2' }} />
                        <Typography sx={{ fontWeight: 500 }}>Card Payment</Typography>
                      </Box>
                    }
                  />
                </Paper>

                <Paper sx={{ p: 1.5, mb: 1, border: paymentMethod === 'upi' ? '2px solid #1976d2' : '1px solid #e0e0e0' }}>
                  <FormControlLabel
                    value="upi"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <QrCode2 sx={{ color: '#9c27b0' }} />
                        <Typography sx={{ fontWeight: 500 }}>UPI</Typography>
                      </Box>
                    }
                  />
                </Paper>

                <Paper sx={{ p: 1.5, border: paymentMethod === 'netbanking' ? '2px solid #1976d2' : '1px solid #e0e0e0' }}>
                  <FormControlLabel
                    value="netbanking"
                    control={<Radio />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AccountBalance sx={{ color: '#f57c00' }} />
                        <Typography sx={{ fontWeight: 500 }}>Net Banking</Typography>
                      </Box>
                    }
                  />
                </Paper>
              </RadioGroup>
            </FormControl>

            {/* Payment Method Specific Fields */}
            {paymentMethod === 'cash' && (
              <Box sx={{ mt: 2 }}>
                <TextField
                  label="Cash Received"
                  fullWidth
                  required
                  type="number"
                  size="small"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  sx={{
                    mb: 1.5,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    }
                  }}
                  InputProps={{
                    startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
                  }}
                />
                {cashReceived && parseFloat(cashReceived) >= total && (
                  <Alert severity="success" sx={{ borderRadius: '8px' }}>
                    Change to return: ₹{changeAmount}
                  </Alert>
                )}
                {cashReceived && parseFloat(cashReceived) < total && (
                  <Alert severity="error" sx={{ borderRadius: '8px' }}>
                    Insufficient amount. Need ₹{(total - parseFloat(cashReceived)).toFixed(2)} more
                  </Alert>
                )}
              </Box>
            )}

            {paymentMethod === 'card' && (
              <Box sx={{ mt: 2 }}>
                <TextField
                  label="Card Number (Last 4 digits)"
                  fullWidth
                  required
                  size="small"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="XXXX"
                  inputProps={{ maxLength: 4 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    }
                  }}
                />
              </Box>
            )}

            {paymentMethod === 'upi' && (
              <Box sx={{ mt: 2 }}>
                <TextField
                  label="UPI ID"
                  fullWidth
                  required
                  size="small"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="username@upi"
                  sx={{
                    mb: 1.5,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    }
                  }}
                />
                <TextField
                  label="Transaction ID"
                  fullWidth
                  required
                  size="small"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Enter UPI transaction ID"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    }
                  }}
                />
              </Box>
            )}

            {paymentMethod === 'netbanking' && (
              <Box sx={{ mt: 2 }}>
                <TextField
                  label="Transaction ID"
                  fullWidth
                  required
                  size="small"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Enter transaction ID"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    }
                  }}
                />
              </Box>
            )}
          </DialogContent>

          <Divider />
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button
              onClick={handleClose}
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
              disabled={!isPaymentValid() || processing}
              sx={{
                textTransform: 'none',
                px: 3,
              }}
            >
              {processing ? 'Processing...' : `Confirm Payment ₹${total.toFixed(2)}`}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}