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
  ArrowBack,
} from '@mui/icons-material';
import SearchIcon from '@mui/icons-material/Search';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { API_BASE_URL } from '../../api';
import { getUserInfo } from '../../Utils/auth';

dayjs.extend(customParseFormat);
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

const sampleItems = [
  { id: 1, name: 'Item-1' },
  { id: 2, name: 'Item-2' },
  { id: 3, name: 'Item-3' },
  { id: 4, name: 'Item-4' },
];

export default function Invoice() {
  const [invoice, setInvoice] = useState({
    invoiceNo: '',
    date: new Date().toISOString().split('T')[0],
    customerId: '',
    customerName: '',
    address: '',
    salesType: 'Cash',
    creditDays: 0,
    remarks: '',
    branch_id: '',  // ← ADD THIS LINE
    items: [{
      itemId: '',
      itemName: '',
      rate: 0,
      qty: 0,
      discountPercent: 0,
      taxPercent: 0,
      amount: '0.00',
      discount: '0.00',
      taxableAmount: '0.00',
      tax: '0.00',
      netAmount: '0.00',
      batchId: 1,
      stockStatusId: 1,
    }],
    transportCharges: 0,
  });

  const [showForm, setShowForm] = useState(false);
  const [salesList, setSalesList] = useState([]);
  const [loadingSalesList, setLoadingSalesList] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchQuery, setSearchQuery] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingSalesId, setEditingSalesId] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [saleToDelete, setSaleToDelete] = useState(null);
  const [loadingInvoiceNo, setLoadingInvoiceNo] = useState(false);
  const [branches, setBranches] = useState([]);
  const [userInfo, setUserInfo] = useState(null);
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };
  const fetchInvoiceNumber = async () => {
    setLoadingInvoiceNo(true);  // ← ADD THIS
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/dymaic_code_generation`, {
        method: 'POST',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: "INV",
          module: "SALES",
          length: "5"
        })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.serial_number) {
          setInvoice(prev => ({
            ...prev,
            invoiceNo: result.serial_number
          }));
        } else {
          showSnackbar('Failed to generate invoice number', 'error');
        }
      } else {
        showSnackbar('Error fetching invoice number', 'error');
      }
    } catch (error) {
      console.error('Error fetching invoice number:', error);
      showSnackbar('Error generating invoice number', 'error');
    } finally {
      setLoadingInvoiceNo(false);  // ← ADD THIS
    }
  };
  const fetchSalesList = async () => {
    setLoadingSalesList(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/sales/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setSalesList(result.data);
        } else {
          setSalesList([]);
        }
      } else {
        showSnackbar('Failed to fetch sales list', 'error');
        setSalesList([]);
      }
    } catch (error) {
      console.error('Error fetching sales list:', error);
      showSnackbar('Error loading sales list', 'error');
      setSalesList([]);
    } finally {
      setLoadingSalesList(false);
    }
  };
  useEffect(() => {
    // Get user info from localStorage
    const user = getUserInfo();
    setUserInfo(user);

    fetchInvoiceNumber();
    fetchBranches();
    fetchSalesList();
    fetchCustomersForList();  // ← ADD THIS LINE TOO
  }, []);
  const calculateItemAmount = (rate, qty, discountPercent, taxPercent) => {
    const amount = rate * qty;
    const discount = (amount * discountPercent) / 100;
    const taxableAmount = amount - discount;
    const tax = (taxableAmount * taxPercent) / 100;
    const netAmount = taxableAmount + tax;

    return {
      amount: amount.toFixed(2),
      discount: discount.toFixed(2),
      taxableAmount: taxableAmount.toFixed(2),
      tax: tax.toFixed(2),
      netAmount: netAmount.toFixed(2),
    };
  };

  const handleAddNewRow = () => {
    const newItem = {
      itemId: '',
      itemName: '',
      rate: 0,
      qty: 0,
      discountPercent: 0,
      taxPercent: 0,
      amount: '0.00',
      discount: '0.00',
      taxableAmount: '0.00',
      tax: '0.00',
      netAmount: '0.00',
      batchId: 1,
      stockStatusId: 1,
    };

    setInvoice({
      ...invoice,
      items: [...invoice.items, newItem],
    });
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
  const handleItemFieldChange = (index, field, value) => {
    const newItems = [...invoice.items];
    newItems[index] = { ...newItems[index], [field]: value };

    if (field === 'itemId') {
      const item = sampleItems.find(i => i.id === parseInt(value));
      if (item) {
        newItems[index].itemName = item.name;
      }
    }

    if (['rate', 'qty', 'discountPercent', 'taxPercent'].includes(field)) {
      const calculations = calculateItemAmount(
        parseFloat(newItems[index].rate) || 0,
        parseFloat(newItems[index].qty) || 0,
        parseFloat(newItems[index].discountPercent) || 0,
        parseFloat(newItems[index].taxPercent) || 0
      );
      newItems[index] = { ...newItems[index], ...calculations };
    }

    setInvoice({ ...invoice, items: newItems });
  };

  const handleRemoveItem = (index) => {
    const newItems = invoice.items.filter((_, i) => i !== index);
    setInvoice({ ...invoice, items: newItems });
    showSnackbar('Item removed successfully', 'success');
  };

  const calculateTotals = () => {
    const uniqueItems = new Set(invoice.items.map(item => item.itemId)).size;
    const totalQty = invoice.items.reduce((sum, item) => sum + parseFloat(item.qty || 0), 0);
    const totalDiscount = invoice.items.reduce((sum, item) => sum + parseFloat(item.discount || 0), 0);
    const totalTax = invoice.items.reduce((sum, item) => sum + parseFloat(item.tax || 0), 0);
    const grossAmount = invoice.items.reduce((sum, item) => sum + parseFloat(item.netAmount || 0), 0);

    const transportCharges = parseFloat(invoice.transportCharges || 0);
    const subtotal = grossAmount + transportCharges;

    const rounded = Math.round(subtotal);
    const roundOff = rounded - subtotal;

    const netAmount = rounded;

    return {
      uniqueItems,
      totalQty,
      totalDiscount: totalDiscount.toFixed(2),
      totalTax: totalTax.toFixed(2),
      grossAmount: grossAmount.toFixed(2),
      transportCharges: transportCharges.toFixed(2),
      roundOff: roundOff.toFixed(2),
      netAmount: netAmount.toFixed(2),
    };
  };

  const totals = calculateTotals();
  const handleSave = async () => {
    if (!invoice.customerId) {
      showSnackbar('Please select a customer', 'error');
      return;
    }
    if (invoice.items.length === 0 || !invoice.items.some(item => item.itemId)) {
      showSnackbar('Please add at least one item', 'error');
      return;
    }

    const validItems = invoice.items.filter(item => item.itemId && item.qty > 0);

    if (validItems.length === 0) {
      showSnackbar('Please add valid items with quantity', 'error');
      return;
    }

    const payload = {
      branch_id: parseInt(invoice.branch_id),  // ← ADD THIS LINE
      invoice_date: invoice.date,
      customer_id: parseInt(invoice.customerId),
      hdr_gross_amount: parseFloat(totals.grossAmount),
      net_bill_amount: parseFloat(totals.netAmount),
      transport_charges: parseFloat(invoice.transportCharges) || 0,
      credit_days: parseInt(invoice.creditDays) || 0,
      remarks: invoice.remarks || '',

      sales_items: validItems.map(item => ({
        item_id: parseInt(item.itemId),
        batch_id: 1,
        qty: parseFloat(item.qty),
        rate: parseFloat(item.rate),
        stock_status_id: 1,
        item_gross_amount: parseFloat(item.amount),
        item_discount_per: parseFloat(item.discountPercent) || 0,
        item_discount_amount: parseFloat(item.discount) || 0,
        item_taxable_amount: parseFloat(item.taxableAmount) || 0,
        item_tax_rate: parseFloat(item.taxPercent) || 0,
        item_tax_amount: parseFloat(item.tax) || 0,
        item_net_amount: parseFloat(item.netAmount)
      }))
    };

    const url = editMode
      ? `${API_BASE_URL}/api/sales/update/${editingSalesId}`
      : `${API_BASE_URL}/api/sales/add`;

    const method = editMode ? 'PUT' : 'POST';

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(url, {
        method: method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          showSnackbar(
            editMode ? 'Invoice updated successfully!' : 'Invoice saved successfully!',
            'success'
          );
          setShowForm(false);
          setEditMode(false);
          setEditingSalesId(null);
          fetchSalesList();
        } else {
          showSnackbar(result.message || 'Failed to save invoice', 'error');
        }
      } else {
        const errorResult = await response.json();
        showSnackbar(errorResult.message || 'Error saving invoice', 'error');
      }
    } catch (error) {
      console.error('Error saving invoice:', error);
      showSnackbar('Network error. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };
  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
      setShowForm(false);
      setEditMode(false);
      setEditingSalesId(null);
    }
  };
  const handleEditSale = async (sale) => {
    try {
      const token = localStorage.getItem('token');
      const salesId = sale.sales_id;

      const response = await fetch(`${API_BASE_URL}/api/sales/list_by_id/${salesId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        const data = result.data || result;
        const salesItems = data.sales_items || [];

        // Map API response to form structure
        const formattedItems = salesItems.map(item => {
          const calculations = calculateItemAmount(
            parseFloat(item.rate),
            parseFloat(item.qty),
            parseFloat(item.item_discount_per) || 0,
            parseFloat(item.item_tax_rate) || 0
          );

          return {
            itemId: item.item_id,
            itemName: item.product_name,
            rate: parseFloat(item.rate),
            qty: parseFloat(item.qty),
            discountPercent: parseFloat(item.item_discount_per) || 0,
            taxPercent: parseFloat(item.item_tax_rate) || 0,
            amount: calculations.amount,
            discount: calculations.discount,
            taxableAmount: calculations.taxableAmount,
            tax: calculations.tax,
            netAmount: calculations.netAmount,
            batchId: item.batch_id || 1,
            stockStatusId: 1,
          };
        });

        // Fetch customer name
        const customerId = data.customer_id;
        const customerResponse = await fetch(`${API_BASE_URL}/api/common_api/get_customer_ledger_id_with_adress`, {
          method: 'GET',
          headers: {
            'Authorization': token,
            'Content-Type': 'application/json',
          },
        });

        let customerName = '';

        if (customerResponse.ok) {
          const customerResult = await customerResponse.json();
          if (customerResult.success && customerResult.data) {
            // Find the customer by matching ledger_id with customer_id
            const customer = customerResult.data.find(c => c.ledger_id === customerId);
            if (customer) {
              customerName = customer.ledger_name;
            }
          }
        }

        // Combine address_line1 and address_line2 into single address
        const addressParts = [
          data.address_line1,
          data.address_line2
        ].filter(Boolean); // Remove null/undefined/empty values

        const fullAddress = addressParts.join(', ');

        // Pre-fill the form
        setInvoice({
          invoiceNo: data.invoice_no || '',
          date: data.invoice_date ? data.invoice_date.split('T')[0] : new Date().toISOString().split('T')[0],
          customerId: customerId || '',
          customerName: customerName,
          address: fullAddress, // ← Combined address
          salesType: data.credit_days > 0 ? 'Credit' : 'Cash',
          creditDays: data.credit_days || 0,
          remarks: data.remarks || '',
          branch_id: data.branch_id || '',  // ← ADD THIS LINE
          items: formattedItems,
          transportCharges: parseFloat(data.transport_charges) || 0,
        });
        setEditMode(true);
        setEditingSalesId(salesId);
        setShowForm(true);
      } else {
        showSnackbar('Failed to fetch sale details', 'error');
      }
    } catch (error) {
      console.error('Error fetching sale:', error);
      showSnackbar('Error loading sale details', 'error');
    }
  };
  const handleOpenCustomerModal = async () => {
    setIsCustomerModalOpen(true);
    setLoadingCustomers(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/get_customer_ledger_id_with_adress`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setCustomers(result.data);
        } else {
          setCustomers([]);
        }
      } else {
        showSnackbar('Failed to fetch customers', 'error');
        setCustomers([]);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      showSnackbar('Error loading customers', 'error');
      setCustomers([]);
    } finally {
      setLoadingCustomers(false);
    }
  };

  const handleCloseCustomerModal = () => {
    setIsCustomerModalOpen(false);
    setCustomerSearch('');
  };

  const handleOpenItemModal = async (index) => {
    setSelectedItemIndex(index);
    setIsItemModalOpen(true);
    setLoadingItems(true);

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
        const result = await response.json();
        if (result.success && result.data) {
          setItems(result.data);
        } else {
          setItems([]);
        }
      } else {
        showSnackbar('Failed to fetch items', 'error');
        setItems([]);
      }
    } catch (error) {
      console.error('Error fetching items:', error);
      showSnackbar('Error loading items', 'error');
      setItems([]);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleCloseItemModal = () => {
    setIsItemModalOpen(false);
    setSelectedItemIndex(null);
    setItemSearch('');
  };

  const handleSelectItem = (item) => {
    if (selectedItemIndex !== null) {
      const newItems = [...invoice.items];
      const taxRate = parseFloat(item.tax_rate) || 0;

      newItems[selectedItemIndex] = {
        ...newItems[selectedItemIndex],
        itemId: item.product_id,
        itemName: item.product_name,
        rate: parseFloat(item.mrp_price) || 0,
        taxPercent: taxRate,
      };

      const calculations = calculateItemAmount(
        parseFloat(item.mrp_price) || 0,
        parseFloat(newItems[selectedItemIndex].qty) || 0,
        parseFloat(newItems[selectedItemIndex].discountPercent) || 0,
        taxRate
      );
      newItems[selectedItemIndex] = { ...newItems[selectedItemIndex], ...calculations };

      setInvoice({ ...invoice, items: newItems });
      handleCloseItemModal();
      showSnackbar('Item selected successfully', 'success');
    }
  };

  const filteredCustomers = customers.filter(customer =>
    customer.ledger_name.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const filteredItems = items.filter(item => {
    const searchTerm = itemSearch.toLowerCase().trim();
    const productName = (item.product_name || '').toLowerCase();
    const productCode = (item.product_code || '').toLowerCase();

    return productName.includes(searchTerm) || productCode.includes(searchTerm);
  });

  const filteredSalesList = Array.isArray(salesList)
    ? salesList.filter((sale) =>
      sale.invoice_no?.toString().includes(searchQuery) ||
      sale.customer_id?.toString().includes(searchQuery)
    )
    : [];
  const handleOpenDeleteDialog = (sale) => {
    setSaleToDelete(sale);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setSaleToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!saleToDelete) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/sales/delete/${saleToDelete.sales_id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          showSnackbar('Sale deleted successfully', 'success');
          fetchSalesList(); // Refresh the list
          handleCloseDeleteDialog();
        } else {
          showSnackbar(result.message || 'Failed to delete sale', 'error');
        }
      } else {
        showSnackbar('Error deleting sale', 'error');
      }
    } catch (error) {
      console.error('Error deleting sale:', error);
      showSnackbar('Network error. Please try again.', 'error');
    }
  };
  const formatDateToDDMMYYYY = (dateStr) => {
    if (!dateStr) return '';
    const [yyyy, mm, dd] = dateStr.split('-');
    return `${dd}/${mm}/${yyyy}`;
  };

  const parseDDMMYYYYToISO = (dateStr) => {
    const [dd, mm, yyyy] = dateStr.split('/');
    if (!dd || !mm || !yyyy) return '';
    return `${yyyy}-${mm}-${dd}`;
  };
  const fetchCustomersForList = async () => {
    setLoadingCustomers(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${API_BASE_URL}/api/common_api/get_customer_ledger_id_with_adress`,
        {
          method: 'GET',
          headers: {
            Authorization: token,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setCustomers(result.data);
        }
      }
    } catch (error) {
      console.error('Error fetching customers', error);
    } finally {
      setLoadingCustomers(false);
    }
  };

  return (
    <ThemeProvider theme={lightTheme}>
      <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: 'background.default', minHeight: '100vh' }}>
        {!showForm ? (
          <>
            {/* Header */}
            <Box sx={{ mb: 3 }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 600,
                  mb: 1,
                  color: '#1a1a1a',
                  textAlign: 'left',
                  fontSize: { xs: '1.25rem', sm: '1.5rem' }
                }}
              >
                Sales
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
                <Button

                  onClick={async () => {  // ← Make this async
                    const user = getUserInfo();
                    setEditMode(false);
                    setEditingSalesId(null);

                    // First, show the form with empty invoice number
                    setInvoice({
                      invoiceNo: '',  // ← Empty for now
                      date: new Date().toISOString().split('T')[0],
                      customerId: '',
                      customerName: '',
                      address: '',
                      salesType: 'Cash',
                      creditDays: 0,
                      remarks: '',
                      branch_id: user?.role_id === 1 ? '' : (user?.branch_id || ''),
                      items: [{
                        itemId: '',
                        itemName: '',
                        rate: 0,
                        qty: 0,
                        discountPercent: 0,
                        taxPercent: 0,
                        amount: '0.00',
                        discount: '0.00',
                        taxableAmount: '0.00',
                        tax: '0.00',
                        netAmount: '0.00',
                        batchId: 1,
                        stockStatusId: 1,
                      }],
                      transportCharges: 0,
                    });
                    setShowForm(true);

                    // Then fetch the invoice number
                    await fetchInvoiceNumber();  // ← ADD THIS
                  }}
                >
                  Add Sales
                </Button>
              </Box>
            </Box>

            {/* Sales List Table */}
            {loadingSalesList ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : filteredSalesList.length === 0 ? (
              <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  {searchQuery ? 'No sales records found matching your search' : 'No sales records available. Click "Add Sales" to create one.'}
                </Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Invoice No</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Customer</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Mode</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Amount</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Remarks</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredSalesList.map((sale, index) => (
                      <TableRow
                        key={sale.sales_id || index}
                        sx={{
                          bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                          '&:hover': { bgcolor: '#f0f0f0' },
                          transition: 'background-color 0.2s'
                        }}
                      >
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{sale.invoice_no || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{sale.invoice_date || '-'}</TableCell>
                        <TableCell>{customers.find(c => c.ledger_id === sale.customer_id)?.ledger_name || '-'}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{sale.sale_mode || '-'}</TableCell>
                        <TableCell align="right" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>₹{parseFloat(sale.net_bill_amount || 0).toFixed(2)}</TableCell>
                        <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{sale.remarks || '-'}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Edit fontSize="small" />}
                              onClick={() => handleEditSale(sale)}                    // ← ADD THIS LINE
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
                              onClick={() => handleOpenDeleteDialog(sale)}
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
        ) : (
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Form Header */}
            <Box sx={{
               p: { xs: 1, sm: 1.5 },
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #e0e0e0',
              bgcolor: 'background.paper',
              mb: 2
            }}>
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                {editMode ? 'Edit Sales Invoice' : 'Sales Invoice'}
              </Typography>
              <Button
                startIcon={<ArrowBack />}
                onClick={() => setShowForm(false)}
                size="small"
                sx={{ textTransform: 'none' }}
              >
                Back to List
              </Button>
            </Box>

            {/* Form Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, overflow: 'auto' }}>
              {/* Invoice Header Information */}
     <Box sx={{ width: '100%', mb: 2 }}>
  <Card sx={{ width: '100%' }}>
    <CardContent sx={{ p: 2 }}>  
               <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5, color: '#1976d2' }}>
                      Invoice Information
                    </Typography>
                    <Box sx={{ width: { xs: '100%', md: '50%' } }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

                        {/* Row 1: Invoice No + Date */}
                        <Box sx={{ display: 'flex', gap: 2 }}>
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                              Invoice No *
                            </Typography>
                            <TextField
                              fullWidth
                              value={loadingInvoiceNo ? '' : invoice.invoiceNo}  // ← Updated
                              disabled
                              size="small"
                              placeholder={loadingInvoiceNo ? "Generating..." : "Invoice Number"}  // ← Updated
                              InputProps={{
                                endAdornment: loadingInvoiceNo ? (
                                  <CircularProgress size={20} />
                                ) : null
                              }}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#f5f5f5' } }}
                            />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                              Date *
                            </Typography>
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              <DatePicker
                                value={invoice.date ? dayjs(invoice.date) : null}
                                onChange={(newValue) => {
                                  if (newValue) {
                                    setInvoice({ ...invoice, date: newValue.format('YYYY-MM-DD') });
                                  }
                                }}
                                format="DD/MM/YYYY"
                                slotProps={{
                                  textField: {
                                    size: 'small',
                                    fullWidth: true,
                                    sx: { '& .MuiOutlinedInput-root': { borderRadius: '8px' } }
                                  }
                                }}
                              />
                            </LocalizationProvider>
                          </Box>
                        </Box>

                        {/* Row 2: Customer + Button */}
                 <Box>
  <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
    Customer *
  </Typography>
  <TextField
    fullWidth
    value={invoice.customerName}
    disabled
    placeholder="Add customer"
    size="small"
    sx={{
      '& .MuiOutlinedInput-root': {
        borderRadius: '8px',
        bgcolor: '#f5f5f5',
        paddingRight: 0
      },
      '& .MuiInputBase-input.Mui-disabled': {
        WebkitTextFillColor: '#000000',
        color: '#000000'
      }
    }}
    InputProps={{
      endAdornment: (
        <Button
          variant="contained"
          onClick={handleOpenCustomerModal}
          sx={{ 
            minWidth: '40px', 
            height: '40px',
            borderRadius: '0 8px 8px 0',
            m: 0
          }}
        >
          <SearchIcon />
        </Button>
      )
    }}
  />
</Box>

                        {/* Row 3: Address (textarea) */}
                        <Box>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Address
                          </Typography>
                          <TextField
                            fullWidth
                            multiline
                            rows={2}
                            value={invoice.address}
                            disabled
                            size="small"
                            placeholder="Address will be auto-filled when you select a customer"
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '8px',
                                bgcolor: '#f5f5f5'
                              },
                              '& .MuiInputBase-input.Mui-disabled': {
                                WebkitTextFillColor: '#000000',
                                color: '#000000'
                              }
                            }}

                          />
                        </Box>
                        {/* Branch */}
                        <Box sx={{ flex: 1 }}>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Branch *
                          </Typography>
                          {userInfo?.role_id === 1 ? (
                            // Dropdown for role_id === 1
                            <TextField
                              select
                              fullWidth
                              value={invoice.branch_id}
                              onChange={(e) => setInvoice({ ...invoice, branch_id: e.target.value })}
                              size="small"
                              SelectProps={{ native: true }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: '8px',
                                  bgcolor: '#f5f5f5'
                                },
                                '& .MuiInputBase-input.Mui-disabled': {
                                  WebkitTextFillColor: '#000000',
                                  color: '#000000'
                                }
                              }}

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
                              value={branches.find(b => b.branch_id == userInfo?.branch_id)?.branch_name || 'Loading...'}
                              size="small"
                              disabled
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: '8px',
                                  bgcolor: '#f5f5f5'
                                },
                                '& .MuiInputBase-input.Mui-disabled': {
                                  WebkitTextFillColor: '#000000',
                                  color: '#000000'
                                }
                              }}

                            />
                          )}
                        </Box>
                        {/* Row 4: Sales Type + Credit Days */}
                        <Box sx={{ display: 'flex', gap: 2 }}>
                          <Box sx={{ flex: invoice.salesType === 'Cash' ? 1 : 1 }}>
                            <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                              Sales Type *
                            </Typography>
                            <TextField
                              select
                              fullWidth
                              value={invoice.salesType}
                              onChange={(e) => setInvoice({
                                ...invoice,
                                salesType: e.target.value,
                                creditDays: e.target.value === 'Cash' ? 0 : invoice.creditDays
                              })}
                              size="small"
                              SelectProps={{ native: true }}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                            >
                              <option value="Cash">Cash</option>
                              <option value="Credit">Credit</option>
                            </TextField>
                          </Box>
                          {invoice.salesType === 'Credit' && (
                            <Box sx={{ flex: 1 }}>
                              <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                Credit Days
                              </Typography>
                              <TextField
                                type="number"
                                fullWidth
                                value={invoice.creditDays}
                                onChange={(e) => setInvoice({ ...invoice, creditDays: e.target.value })}
                                size="small"
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                              />
                            </Box>
                          )}
                        </Box>

                        {/* Row 5: Remarks */}
                        <Box>
                          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                            Remarks
                          </Typography>
                          <TextField
                            fullWidth
                            value={invoice.remarks}
                            onChange={(e) => setInvoice({ ...invoice, remarks: e.target.value })}
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>

              {/* Items Section */}
              <Box sx={{ width: '100%', mb: 3 }}>
                <Card sx={{ width: '100%' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mb: 2 }}>
                      Item List
                    </Typography>
                    {/* Items Table */}
                    <TableContainer sx={{
                      border: '1px solid #e0e0e0',
                      borderRadius: '8px',
                      mb: 3,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                    }}>
                      <Table
                        size="small"
                        sx={{
                          '& th': {
                            fontSize: '0.85rem',
                            fontWeight: 600,
                          },
                          '& td': {
                            fontSize: '0.85rem',
                          },
                        }}
                      >
                        <TableHead>
                          <TableRow sx={{ bgcolor: '#f8f9fa' }}>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 40,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }}>S.No</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              minWidth: 180,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 1
                            }}>Item Name</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.85rem',
                              width: 140,
                              maxWidth: 140,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 1
                            }}>Rate</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 60,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="right">Qty</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 80,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="right">Amount</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 60,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="right">Disc %</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 75,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="right">Discount</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 90,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="right">Taxable Amt</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 60,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="right">Tax %</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 75,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="right">Tax Amt</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 90,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="right">Net Amount</TableCell>
                            <TableCell sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              width: 60,
                              color: '#495057',
                              borderBottom: '2px solid #dee2e6',
                              py: 1.5,
                              px: 0.5
                            }} align="center">Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {invoice.items.map((item, index) => (
                            <TableRow
                              key={index}
                              sx={{
                                '&:hover': { bgcolor: '#f8f9fa' },
                                bgcolor: index % 2 === 0 ? '#ffffff' : '#fafbfc',
                                transition: 'background-color 0.2s'
                              }}
                            >
                              <TableCell sx={{
                                fontSize: '0.75rem',
                                color: '#495057',
                                py: 0.75,
                                px: 0.5,
                                fontWeight: 500
                              }}>{index + 1}</TableCell>
                              <TableCell sx={{
                                py: 0.5,
                                px: 1,
                                width: 140,
                                maxWidth: 140
                              }}>        
                                <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                                  <TextField
                                    fullWidth
                                    value={item.itemName}
                                    disabled
                                    placeholder="Add Item"
                                    size="small"
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        borderRadius: '4px',
                                        bgcolor: '#f8f9fa',
                                        fontSize: '0.75rem',
                                        height: 32,
                                        '& fieldset': { borderColor: '#dee2e6' },
                                        '&:hover fieldset': { borderColor: '#adb5bd' },
                                      },
                                      '& .MuiInputBase-input': {
                                        py: 0.75,
                                        px: 1
                                      },
                                      '& .MuiInputBase-input.Mui-disabled': {
                                        WebkitTextFillColor: '#212529',
                                        color: '#212529',
                                        fontWeight: 500
                                      }
                                    }}
                                  />
                                  <IconButton
                                    size="small"
                                    onClick={() => handleOpenItemModal(index)}
                                    sx={{
                                      bgcolor: '#1976d2',
                                      color: 'white',
                                      '&:hover': { bgcolor: '#1565c0' },
                                      width: 32,
                                      height: 32,
                                      borderRadius: '4px',
                                      boxShadow: '0 2px 4px rgba(25,118,210,0.3)',
                                      flexShrink: 0
                                    }}
                                  >
                                    <SearchIcon sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </Box>
                              </TableCell>
                              <TableCell sx={{ py: 0.5, px: 0.5 }}>
                                <TextField
                                  type="number"
                                  value={item.rate}
                                  onChange={(e) => handleItemFieldChange(index, 'rate', e.target.value)}
                                  disabled
                                  size="small"
                                  sx={{
                                    width: '100%',
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '4px',
                                      bgcolor: '#f8f9fa',
                                      fontSize: '0.75rem',
                                      height: 32,
                                      '& fieldset': { borderColor: '#dee2e6' },
                                    },
                                    '& .MuiInputBase-input': {
                                      textAlign: 'right',
                                      fontWeight: 500,
                                      py: 0.75,
                                      px: 0.5
                                    },
                                    '& .MuiInputBase-input.Mui-disabled': {
                                      WebkitTextFillColor: '#212529',
                                      color: '#212529'
                                    }
                                  }}
                                />
                              </TableCell>
                              <TableCell align="right" sx={{ py: 0.5, px: 0.5 }}>
                                <TextField
                                  type="number"
                                  value={item.qty}
                                  onChange={(e) => handleItemFieldChange(index, 'qty', e.target.value)}
                                  size="small"
                                  sx={{
                                    width: '100%',
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '4px',
                                      fontSize: '0.75rem',
                                      height: 32,
                                      '& fieldset': { borderColor: '#dee2e6' },
                                      '&:hover fieldset': { borderColor: '#1976d2' },
                                      '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                                    },
                                    '& .MuiInputBase-input': {
                                      textAlign: 'right',
                                      fontWeight: 500,
                                      py: 0.75,
                                      px: 0.5
                                    }
                                  }}
                                />
                              </TableCell>
                              <TableCell align="right" sx={{
                                fontSize: '0.75rem',
                                color: '#495057',
                                py: 0.75,
                                px: 0.5,
                                fontWeight: 500
                              }}>
                                ₹{item.amount}
                              </TableCell>
                              <TableCell align="right" sx={{ py: 0.5, px: 0.5 }}>
                                <TextField
                                  type="number"
                                  value={item.discountPercent}
                                  onChange={(e) => handleItemFieldChange(index, 'discountPercent', e.target.value)}
                                  size="small"
                                  sx={{
                                    width: '100%',
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '4px',
                                      fontSize: '0.75rem',
                                      height: 32,
                                      '& fieldset': { borderColor: '#dee2e6' },
                                      '&:hover fieldset': { borderColor: '#1976d2' },
                                      '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                                    },
                                    '& input': {
                                      textAlign: 'right',
                                      fontWeight: 500,
                                      py: 0.75,
                                      px: 0.5
                                    }
                                  }}
                                />
                              </TableCell>
                              <TableCell align="right" sx={{
                                fontSize: '0.75rem',
                                color: '#28a745',
                                py: 0.75,
                                px: 0.5,
                                fontWeight: 600
                              }}>
                                ₹{item.discount}
                              </TableCell>
                              <TableCell align="right" sx={{
                                fontSize: '0.75rem',
                                color: '#495057',
                                py: 0.75,
                                px: 0.5,
                                fontWeight: 600
                              }}>
                                ₹{item.taxableAmount}
                              </TableCell>
                              <TableCell align="right" sx={{ py: 0.5, px: 0.5 }}>
                                <TextField
                                  type="number"
                                  value={item.taxPercent}
                                  onChange={(e) => handleItemFieldChange(index, 'taxPercent', e.target.value)}
                                  disabled
                                  size="small"
                                  sx={{
                                    width: '100%',
                                    '& .MuiOutlinedInput-root': {
                                      borderRadius: '4px',
                                      bgcolor: '#f8f9fa',
                                      fontSize: '0.75rem',
                                      height: 32,
                                      '& fieldset': { borderColor: '#dee2e6' },
                                    },
                                    '& .MuiInputBase-input': {
                                      textAlign: 'right',
                                      fontWeight: 500,
                                      py: 0.75,
                                      px: 0.5
                                    },
                                    '& .MuiInputBase-input.Mui-disabled': {
                                      WebkitTextFillColor: '#212529',
                                      color: '#212529'
                                    }
                                  }}
                                />
                              </TableCell>
                              <TableCell align="right" sx={{
                                fontSize: '0.75rem',
                                color: '#495057',
                                py: 0.75,
                                px: 0.5,
                                fontWeight: 500
                              }}>
                                ₹{item.tax}
                              </TableCell>
                              <TableCell align="right" sx={{
                                fontSize: '0.75rem',
                                color: '#1976d2',
                                py: 0.75,
                                px: 0.5,
                                fontWeight: 700
                              }}>
                                ₹{item.netAmount}
                              </TableCell>
                              <TableCell align="center" sx={{ py: 0.5, px: 0.5 }}>
                                <IconButton
                                  size="small"
                                  onClick={() => handleRemoveItem(index)}
                                  sx={{
                                    color: '#dc3545',
                                    '&:hover': {
                                      bgcolor: '#fff5f5',
                                      color: '#c82333'
                                    },
                                    transition: 'all 0.2s',
                                    width: 28,
                                    height: 28
                                  }}
                                >
                                  <Delete sx={{ fontSize: 16 }} />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))}

                          {/* Add Line Row */}
                          <TableRow sx={{ bgcolor: '#f8f9fa', borderTop: '2px solid #dee2e6' }}>
                            <TableCell colSpan={12} sx={{ py: 1.5, px: 1 }}>
                              <Button
                                onClick={handleAddNewRow}
                                variant="outlined"
                                startIcon={<Add />}
                                size="small"
                                sx={{
                                  textTransform: 'none',
                                  borderWidth: 1.5,
                                  borderColor: '#1976d2',
                                  color: '#1976d2',
                                  fontWeight: 500,
                                  px: 2,
                                  py: 0.5,
                                  fontSize: '0.75rem',
                                  borderRadius: '4px',
                                  '&:hover': {
                                    borderWidth: 1.5,
                                    bgcolor: '#e3f2fd',
                                    borderColor: '#1565c0'
                                  }
                                }}
                              >
                                Add Line
                              </Button>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>

                    {/* Summary Section */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4, flexWrap: 'wrap', mt: 3, mb: 2 }}>
                      {/* Left Summary */}
                      <Box sx={{ minWidth: 280, maxWidth: 320 }}>
                        <Card sx={{
                          border: '1px solid #e0e0e0',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          overflow: 'hidden'
                        }}>
                          <Table size="medium">
                            <TableBody>
                              <TableRow>
                                <TableCell sx={{
                                  fontWeight: 600,
                                  bgcolor: '#f8f9fa',
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>Total Items</TableCell>
                                <TableCell align="right" sx={{
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  fontWeight: 500,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>{totals.uniqueItems}</TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell sx={{
                                  fontWeight: 600,
                                  bgcolor: '#f8f9fa',
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>Total Qty</TableCell>
                                <TableCell align="right" sx={{
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  fontWeight: 500,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>{totals.totalQty}</TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell sx={{
                                  fontWeight: 600,
                                  bgcolor: '#f8f9fa',
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>Discount</TableCell>
                                <TableCell align="right" sx={{
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  fontWeight: 500,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>{totals.totalDiscount}</TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell sx={{
                                  fontWeight: 600,
                                  bgcolor: '#f8f9fa',
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5
                                }}>Tax Amount</TableCell>
                                <TableCell align="right" sx={{
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  fontWeight: 500
                                }}>{totals.totalTax}</TableCell>
                              </TableRow>
                            </TableBody>
                          </Table>
                        </Card>
                      </Box>

                      {/* Right Summary */}
                      <Box sx={{ minWidth: 420, maxWidth: 520 }}>
                        <Card sx={{
                          border: '1px solid #e0e0e0',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                          borderRadius: '12px',
                          overflow: 'hidden'
                        }}>
                          <Table size="medium">
                            <TableBody>
                              <TableRow>
                                <TableCell sx={{
                                  fontWeight: 600,
                                  bgcolor: '#f8f9fa',
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>Gross Amount</TableCell>
                                <TableCell align="right" sx={{
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  fontWeight: 500,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>{totals.grossAmount}</TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell sx={{
                                  fontWeight: 600,
                                  bgcolor: '#f8f9fa',
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>Transport Charges</TableCell>
                                <TableCell align="right" sx={{ py: 2, px: 2.5, borderBottom: '1px solid #e0e0e0' }}>
                                  <TextField
                                    type="number"
                                    value={invoice.transportCharges}
                                    onChange={(e) => setInvoice({ ...invoice, transportCharges: e.target.value })}
                                    size="small"
                                    sx={{
                                      width: 120,
                                      '& .MuiOutlinedInput-root': { borderRadius: '6px' },
                                      '& input': { textAlign: 'right', fontSize: '0.875rem' }
                                    }}
                                  />
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell sx={{
                                  fontWeight: 600,
                                  bgcolor: '#f8f9fa',
                                  fontSize: '0.875rem',
                                  py: 2,
                                  px: 2.5,
                                  borderBottom: '1px solid #e0e0e0'
                                }}>Round Off</TableCell>
                                <TableCell
                                  align="right"
                                  sx={{
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    py: 2,
                                    px: 2.5,
                                    borderBottom: '1px solid #e0e0e0',
                                    color: parseFloat(totals.roundOff) >= 0 ? '#2e7d32' : '#d32f2f'
                                  }}
                                >
                                  {parseFloat(totals.roundOff) >= 0 ? `+${totals.roundOff}` : totals.roundOff}
                                </TableCell>
                              </TableRow>
                              <TableRow sx={{ bgcolor: '#e3f2fd' }}>
                                <TableCell sx={{
                                  fontWeight: 700,
                                  fontSize: '1rem',
                                  py: 2.5,
                                  px: 2.5
                                }}>Net Amount</TableCell>
                                <TableCell align="right" sx={{
                                  fontSize: '1.1rem',
                                  fontWeight: 700,
                                  color: '#1976d2',
                                  py: 2.5,
                                  px: 2.5
                                }}>
                                  ₹{totals.netAmount}
                                </TableCell>
                              </TableRow>
                            </TableBody>
                          </Table>
                        </Card>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            </Box>

            {/* Form Footer */}
            <Box sx={{
              p: 2,
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1.5,
              borderTop: '1px solid #e0e0e0',
              bgcolor: 'background.paper'
            }}>
              <Button
                onClick={handleCancel}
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
                onClick={handleSave}
                variant="contained"
                disabled={submitting}
                size="small"
                sx={{
                  textTransform: 'none',
                  px: 3,
                  py: 0.75
                }}
              >
                {submitting ? 'Saving...' : (editMode ? 'Update' : 'Save')}
              </Button>
            </Box>
          </Box>
        )}

        {/* Customer Selection Modal */}
        <Dialog
          open={isCustomerModalOpen}
          onClose={handleCloseCustomerModal}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: { borderRadius: '12px' }
          }}
        >
          <DialogTitle sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Select Customer
            <IconButton
              onClick={handleCloseCustomerModal}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            {/* Search Input */}
            <TextField
              placeholder="Search customer by name..."
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              size="small"
              autoFocus
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  bgcolor: '#f5f5f5'
                },
                '& .MuiInputBase-input.Mui-disabled': {
                  WebkitTextFillColor: '#000000',
                  color: '#000000'
                }
              }}

            />

            {loadingCustomers ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : filteredCustomers.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="text.secondary">
                  {customerSearch ? 'No customers match your search' : 'No customers found'}
                </Typography>
              </Box>
            ) : (
              <TableContainer sx={{ maxHeight: 400, border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Code</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Customer Name</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredCustomers.map((customer) => (
                      <TableRow key={customer.ledger_id} sx={{ '&:hover': { bgcolor: '#f9f9f9' } }}>
                        <TableCell sx={{ fontSize: '0.875rem' }}>{customer.ledger_code}</TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>{customer.ledger_name}</TableCell>
                        <TableCell align="center">
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => {
                              // Build address string from address fields
                              const addressParts = [
                                customer.address_line1,
                                customer.address_line2,
                                customer.city,
                                customer.state,
                                customer.pincode,
                                customer.country
                              ].filter(Boolean); // Remove null/undefined values

                              const fullAddress = addressParts.join(', ');

                              setInvoice({
                                ...invoice,
                                customerId: customer.ledger_id,
                                customerName: customer.ledger_name,
                                address: fullAddress
                              });
                              handleCloseCustomerModal();
                              showSnackbar('Customer selected successfully', 'success');
                            }}
                            sx={{ textTransform: 'none', px: 2 }}
                          >
                            Select
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={handleCloseCustomerModal}
              variant="outlined"
              size="small"
              sx={{ textTransform: 'none', px: 2 }}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Item Selection Modal */}
        <Dialog
          open={isItemModalOpen}
          onClose={handleCloseItemModal}
          maxWidth="lg"
          fullWidth
          PaperProps={{
            sx: { borderRadius: '12px' }
          }}
        >
          <DialogTitle sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Select Item
            <IconButton
              onClick={handleCloseItemModal}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            {/* Search Input */}
            <TextField
              placeholder="Search item by name..."
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              size="small"
              autoFocus
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  bgcolor: '#f5f5f5'
                },
                '& .MuiInputBase-input.Mui-disabled': {
                  WebkitTextFillColor: '#000000',
                  color: '#000000'
                }
              }}

            />

            {loadingItems ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : filteredItems.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography color="text.secondary">
                  {itemSearch ? 'No items match your search' : 'No items found'}
                </Typography>
              </Box>
            ) : (
              <TableContainer sx={{ maxHeight: 400, border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Item Code</TableCell>
                      <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Item Name</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>MRP Rate</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Tax %</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, bgcolor: '#f5f5f5' }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.product_id} sx={{ '&:hover': { bgcolor: '#f9f9f9' } }}>
                        <TableCell sx={{ fontSize: '0.875rem' }}>{item.product_code}</TableCell>
                        <TableCell sx={{ fontSize: '0.875rem' }}>{item.product_name}</TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.875rem' }}>{parseFloat(item.mrp_price).toFixed(2)}</TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.875rem' }}>{parseFloat(item.tax_rate).toFixed(2)}%</TableCell>
                        <TableCell align="center">
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => handleSelectItem(item)}
                            sx={{ textTransform: 'none', px: 2 }}
                          >
                            Select
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={handleCloseItemModal}
              variant="outlined"
              size="small"
              sx={{ textTransform: 'none', px: 2 }}
            >
              Close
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
      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '12px' }
        }}
      >
        <DialogTitle sx={{ fontWeight: 600, fontSize: '1.25rem', pb: 1 }}>
          Delete Sale
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 3, pb: 2 }}>
          <Typography sx={{ mb: 1, fontSize: '1rem' }}>
            Are you sure you want to delete <strong>{saleToDelete?.invoice_no}</strong>?
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={handleCloseDeleteDialog}
            variant="outlined"
            sx={{ textTransform: 'none', px: 3 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            sx={{ textTransform: 'none', px: 3 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
}