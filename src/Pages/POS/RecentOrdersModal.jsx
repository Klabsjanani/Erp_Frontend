import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Collapse,
  Chip,
} from '@mui/material';
import {
  Close,
  Receipt,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';

// Static orders data
const staticOrders = [
  {
    order_id: 'ORD001',
    total: 450.50,
    time: '10:30 AM',
    cart_items: [
      { product_id: 1, product_name: 'Basmati Rice 1kg', price: 120, quantity: 2 },
      { product_id: 4, product_name: 'Tea Powder 250g', price: 180, quantity: 1 },
    ]
  },
  {
    order_id: 'ORD002',
    total: 285.00,
    time: '11:15 AM',
    cart_items: [
      { product_id: 2, product_name: 'Toor Dal 1kg', price: 150, quantity: 1 },
      { product_id: 3, product_name: 'Sugar 1kg', price: 45, quantity: 3 },
    ]
  },
  {
    order_id: 'ORD003',
    total: 560.00,
    time: '12:45 PM',
    cart_items: [
      { product_id: 5, product_name: 'Coffee Powder 200g', price: 250, quantity: 2 },
      { product_id: 10, product_name: 'Milk 1L', price: 60, quantity: 1 },
    ]
  },
  {
    order_id: 'ORD004',
    total: 195.00,
    time: '02:20 PM',
    cart_items: [
      { product_id: 7, product_name: 'Biscuits 200g', price: 30, quantity: 3 },
      { product_id: 8, product_name: 'Chips 100g', price: 20, quantity: 2 },
      { product_id: 13, product_name: 'Soap Bar', price: 25, quantity: 3 },
    ]
  },
  {
    order_id: 'ORD005',
    total: 340.00,
    time: '03:50 PM',
    cart_items: [
      { product_id: 14, product_name: 'Shampoo 200ml', price: 180, quantity: 1 },
      { product_id: 11, product_name: 'Curd 500g', price: 40, quantity: 4 },
    ]
  },
];

export default function RecentOrdersModal({ open, onClose, orders }) {
  const [expandedOrder, setExpandedOrder] = useState(null);

  // Use static orders if no orders provided
  const displayOrders = orders.length > 0 ? orders : staticOrders;

  const handleExpandClick = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: '12px', height: '90vh' }
      }}
    >
      <DialogTitle sx={{ fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Receipt color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Recent Orders
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 2 }}>
          {displayOrders.map((order) => (
            <Paper
              key={order.order_id}
              sx={{
                mb: 2,
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  p: 2,
                  bgcolor: '#f5f5f5',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onClick={() => handleExpandClick(order.order_id)}
              >
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {order.order_id}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {order.time}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                    ₹{order.total.toFixed(2)}
                  </Typography>
                  <IconButton size="small">
                    {expandedOrder === order.order_id ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                </Box>
              </Box>

              <Collapse in={expandedOrder === order.order_id} timeout="auto" unmountOnExit>
                <Box sx={{ p: 2 }}>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 600 }}>Quantity</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>Price</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>Total</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {order.cart_items.map((item) => (
                          <TableRow key={item.product_id}>
                            <TableCell>{item.product_name}</TableCell>
                            <TableCell align="center">
                              <Chip label={item.quantity} size="small" />
                            </TableCell>
                            <TableCell align="right">₹{item.price.toFixed(2)}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Collapse>
            </Paper>
          ))}
        </Box>
      </DialogContent>
    </Dialog>
  );
}