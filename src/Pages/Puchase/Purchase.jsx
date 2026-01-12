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

export default function Purchase() {
    const [purchases, setPurchases] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [products, setProducts] = useState([]);
    const [stockStatuses, setStockStatuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [openDrawer, setOpenDrawer] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [branches, setBranches] = useState([]);
const [userInfo, setUserInfo] = useState(null);
    const [currentItem, setCurrentItem] = useState({
        item_id: '',
        stock_status_id: '',
        qty: 0,
        rate: 0,
        item_discount_per: 0,
        item_tax_rate: 0
    });
    const [editingIndex, setEditingIndex] = useState(null);
const [currentPurchase, setCurrentPurchase] = useState({
    id: null,
    invoice_no: '',
    invoice_date: new Date().toISOString().split('T')[0],
    purchase_mode: 'credit',
    vendor_id: '',
    branch_id: '',  // ADD THIS
    remarks: '',
    hdr_discount_per: 0,
    hdr_tax_rate: 18,
    round_off: 0,
    purchase_items: []
});
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [submitting, setSubmitting] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, purchaseId: null, invoiceNo: '' });

    // Fetch all purchases
    const fetchPurchases = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/purchase/list`, {
                method: 'GET',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    setPurchases(data);
                } else if (data.data && Array.isArray(data.data)) {
                    setPurchases(data.data);
                } else {
                    setPurchases([]);
                }
            } else {
                setPurchases([]);
                showSnackbar('Failed to fetch purchases', 'error');
            }
        } catch (error) {
            console.error('Error fetching purchases:', error);
            setPurchases([]);
            showSnackbar('Error loading purchases', 'error');
        } finally {
            setLoading(false);
        }
    };

    // Fetch vendors (ledgers)
    const fetchVendors = async () => {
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
                const vendorData = data.data || data.ledgers || data || [];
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
    // Get user info from localStorage
    const user = getUserInfo();
    setUserInfo(user);
    
    fetchPurchases();
    fetchVendors();
    fetchProducts();
    fetchStockStatuses();
    fetchBranches();
}, []);

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    // Calculate item amounts
    const calculateItemAmounts = (item) => {
        const gross = parseFloat(item.qty) * parseFloat(item.rate);
        const discountAmt = (gross * parseFloat(item.item_discount_per || 0)) / 100;
        const taxable = gross - discountAmt;
        const taxAmt = (taxable * parseFloat(item.item_tax_rate || 0)) / 100;
        const netAmt = taxable + taxAmt;

        return {
            item_gross_amount: gross,
            item_discount_amount: discountAmt,
            item_taxable_amount: taxable,
            item_tax_amount: taxAmt,
            item_net_amount: netAmt
        };
    };

    // Calculate header amounts
const calculateHeaderAmounts = (items) => {
    const hdrGross = items.reduce((sum, item) => sum + parseFloat(item.item_gross_amount || 0), 0);

    return {
        hdr_gross_amount: hdrGross,
        hdr_discount_amount: 0,
        hdr_taxable_amount: hdrGross,
        hdr_tax_amount: 0,
        net_bill_amount: hdrGross
    };
};

    const handleAddPurchase = () => {
          const user = getUserInfo();  // ADD THIS LINE
        setCurrentPurchase({
            id: null,
            invoice_no: '',
            invoice_date: new Date().toISOString().split('T')[0],
            purchase_mode: 'credit',
            vendor_id: '',
             branch_id: user?.role_id === 1 ? '' : (user?.branch_id || ''),  // ADD THIS
            remarks: '',
            hdr_discount_per: 0,
            hdr_tax_rate: 18,
            round_off: 0,
            purchase_items: []
        });
        setEditMode(false);
        setOpenDrawer(true);
        setCurrentItem({
            item_id: '',
            stock_status_id: '',
            qty: 0,
            rate: 0,
            item_discount_per: 0,
            item_tax_rate: 0
        });
        setEditingIndex(null);
    };

    const handleEditPurchase = async (purchase) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/purchase/list_by_id/${purchase.purchase_id}`, {
                method: 'GET',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const result = await response.json();
                const data = result.data;
                const items = data.purchase_items || [];

                setCurrentPurchase({
                    id: purchase.purchase_id,
                    invoice_no: data.invoice_no || '',
                    invoice_date: data.invoice_date ? data.invoice_date.split('T')[0] : new Date().toISOString().split('T')[0],
                    purchase_mode: data.purchase_mode || 'credit',
                    vendor_id: data.vendor_id || '',
                     branch_id: data.branch_id || '',  // ADD THIS
                    remarks: data.remarks || '',
                    hdr_discount_per: parseFloat(data.hdr_discount_per || 0),
                    hdr_tax_rate: parseFloat(data.hdr_tax_rate || 18),
                    round_off: parseFloat(data.round_off || 0),
                    purchase_items: items.map(item => ({
                        ...item,
                        item_id: Number(item.item_id),
                        stock_status_id: Number(item.stock_status_id || ''),
                        qty: Number(item.qty),
                        rate: Number(item.rate),
                        item_discount_per: Number(item.item_discount_per || 0),
                        item_tax_rate: Number(item.item_tax_rate || 0),
                        item_gross_amount: Number(item.item_gross_amount),
                        item_discount_amount: Number(item.item_discount_amount),
                        item_taxable_amount: Number(item.item_taxable_amount),
                        item_tax_amount: Number(item.item_tax_amount),
                        item_net_amount: Number(item.item_net_amount),
                    }))
                });

                setEditMode(true);
                setOpenDrawer(true);
                setCurrentItem({
                    item_id: '',
                    stock_status_id: '',
                    qty: 0,
                    rate: 0,
                    item_discount_per: 0,
                    item_tax_rate: 0
                });
                setEditingIndex(null);
            } else {
                showSnackbar('Failed to fetch purchase details', 'error');
            }
        } catch (error) {
            console.error('Error fetching purchase:', error);
            showSnackbar('Error loading purchase details', 'error');
        }
    };

    const handleDeleteClick = (purchase) => {
        setDeleteDialog({
            open: true,
            purchaseId: purchase.purchase_id,
            invoiceNo: purchase.invoice_no || 'this purchase'
        });
    };

    const handleCloseDeleteDialog = () => {
        setDeleteDialog({ open: false, purchaseId: null, invoiceNo: '' });
    };

    const handleDeletePurchase = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/purchase/delete/${deleteDialog.purchaseId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                showSnackbar('Purchase deleted successfully', 'success');
                fetchPurchases();
            } else {
                const errorData = await response.json();
                showSnackbar(errorData.message || 'Failed to delete purchase', 'error');
            }
        } catch (error) {
            console.error('Error deleting purchase:', error);
            showSnackbar('Error deleting purchase', 'error');
        } finally {
            handleCloseDeleteDialog();
        }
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

        const calculatedAmounts = calculateItemAmounts(currentItem);
        const newItem = { ...currentItem, ...calculatedAmounts };

        setCurrentPurchase({
            ...currentPurchase,
            purchase_items: [...currentPurchase.purchase_items, newItem]
        });

        setCurrentItem({
            item_id: '',
            stock_status_id: '',
            qty: 0,
            rate: 0,
            item_discount_per: 0,
            item_tax_rate: 0
        });
        showSnackbar('Item added successfully', 'success');
    };

    const handleEditItem = (index) => {
        setCurrentItem({ ...currentPurchase.purchase_items[index] });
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

        const calculatedAmounts = calculateItemAmounts(currentItem);
        const updatedItem = { ...currentItem, ...calculatedAmounts };

        const newItems = [...currentPurchase.purchase_items];
        newItems[editingIndex] = updatedItem;
        setCurrentPurchase({ ...currentPurchase, purchase_items: newItems });

        setCurrentItem({
            item_id: '',
            stock_status_id: '',
            qty: 0,
            rate: 0,
            item_discount_per: 0,
            item_tax_rate: 0
        });
        setEditingIndex(null);
        showSnackbar('Item updated successfully', 'success');
    };

    const handleRemoveItem = (index) => {
        const newItems = currentPurchase.purchase_items.filter((_, i) => i !== index);
        setCurrentPurchase({ ...currentPurchase, purchase_items: newItems });
    };

    const handleSubmit = async () => {
        if (!currentPurchase.invoice_no) {
            showSnackbar('Invoice number is required', 'error');
            return;
        }
        if (!currentPurchase.invoice_date) {
            showSnackbar('Invoice date is required', 'error');
            return;
        }
        if (!currentPurchase.vendor_id) {
            showSnackbar('Vendor is required', 'error');
            return;
        }
        if (currentPurchase.purchase_items.length === 0) {
            showSnackbar('At least one item is required', 'error');
            return;
        }

        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');

        const headerAmounts = calculateHeaderAmounts(currentPurchase.purchase_items);

            const url = editMode
                ? `${API_BASE_URL}/api/purchase/update/${currentPurchase.id}`
                : `${API_BASE_URL}/api/purchase/add`;

            const method = editMode ? 'PUT' : 'POST';
const payload = {
    invoice_no: currentPurchase.invoice_no,
    invoice_date: currentPurchase.invoice_date,
    purchase_mode: currentPurchase.purchase_mode,
    vendor_id: parseInt(currentPurchase.vendor_id),
    branch_id: parseInt(currentPurchase.branch_id),  // ADD THIS
    remarks: currentPurchase.remarks,
    hdr_gross_amount: parseFloat(headerAmounts.hdr_gross_amount),
    hdr_discount_per: 0,
    hdr_discount_amount: 0,
    hdr_taxable_amount: parseFloat(headerAmounts.hdr_taxable_amount),
    hdr_tax_rate: 0,
    hdr_tax_amount: 0,
    net_bill_amount: parseFloat(headerAmounts.net_bill_amount),
    round_off: 0,
    purchase_items: currentPurchase.purchase_items.map(item => ({
        item_id: parseInt(item.item_id),
        stock_status_id: parseInt(item.stock_status_id),
        qty: parseFloat(item.qty),
        rate: parseFloat(item.rate),
        item_gross_amount: parseFloat(item.item_gross_amount),
        item_discount_per: parseFloat(item.item_discount_per || 0),
        item_discount_amount: parseFloat(item.item_discount_amount),
        item_taxable_amount: parseFloat(item.item_taxable_amount),
        item_tax_rate: parseFloat(item.item_tax_rate || 0),
        item_tax_amount: parseFloat(item.item_tax_amount),
        item_net_amount: parseFloat(item.item_net_amount)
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
                    editMode ? 'Purchase updated successfully' : 'Purchase added successfully',
                    'success'
                );
                setOpenDrawer(false);
                fetchPurchases();
            } else {
                const errorData = await response.json();
                showSnackbar(errorData.message || 'Operation failed', 'error');
            }
        } catch (error) {
            console.error('Error submitting purchase:', error);
            showSnackbar('Error saving purchase', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredPurchases = Array.isArray(purchases)
        ? purchases.filter((purchase) =>
            purchase.invoice_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            purchase.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : [];

    // Calculate totals for summary
    const headerAmounts = currentPurchase.purchase_items.length > 0
        ? calculateHeaderAmounts(
            currentPurchase.purchase_items,
            currentPurchase.hdr_discount_per,
            currentPurchase.hdr_tax_rate
        )
        : {
            hdr_gross_amount: 0,
            hdr_discount_amount: 0,
            hdr_taxable_amount: 0,
            hdr_tax_amount: 0,
            net_bill_amount: 0
        };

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
                                Purchase
                            </Typography>

                            <Box sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                justifyContent: 'space-between',
                                alignItems: { xs: 'stretch', sm: 'center' },
                                gap: 2
                            }}>
                                <TextField
                                    placeholder="Search purchases..."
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
                                    onClick={handleAddPurchase}
                                    size="medium"
                                    sx={{
                                        textTransform: 'none',
                                        px: 2.5,
                                        py: 0.75,
                                        fontSize: '0.875rem',
                                    }}
                                >
                                    Add Purchase
                                </Button>
                            </Box>
                        </Box>

                        {/* Table */}
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                                <CircularProgress />
                            </Box>
                        ) : filteredPurchases.length === 0 ? (
                            <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                                    {searchQuery ? 'No purchases found matching your search' : 'No purchases available. Click "Add Purchase" to create one.'}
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
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Vendor</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Mode</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Amount</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Remarks</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredPurchases.map((purchase, index) => (
                                            <TableRow
                                                key={purchase.purchase_id || index}
                                                sx={{
                                                    bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                                                    '&:hover': { bgcolor: '#f0f0f0' },
                                                    transition: 'background-color 0.2s'
                                                }}
                                            >
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                                                <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{purchase.invoice_no || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{purchase.invoice_date || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{purchase.vendor_name || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{purchase.purchase_mode || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>₹{parseFloat(purchase.net_bill_amount || 0).toFixed(2)}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{purchase.remarks || '-'}</TableCell>
                                                <TableCell align="right">
                                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            startIcon={<Edit fontSize="small" />}
                                                            onClick={() => handleEditPurchase(purchase)}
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
                                                            onClick={() => handleDeleteClick(purchase)}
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
                                {editMode ? 'Edit Purchase' : 'Add New Purchase'}
                            </Typography>
                            <IconButton onClick={() => setOpenDrawer(false)} size="small">
                                <Close />
                            </IconButton>
                        </Box>

                        {/* Form Content */}
                        <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, overflow: 'auto' }}>
                            <Grid container spacing={2.5}>
                                {/* Header Information Card */}
                                <Box sx={{ width: '100%', mb: 3 }}>
                                    <Card sx={{ width: '100%' }}>
                                        <CardContent sx={{ p: 3 }}>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 3, color: '#1976d2' }}>
                                                Purchase Information
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%' }}>
                                                {/* Invoice Number */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Invoice Number *
                                                    </Typography>
                                                    <TextField
                                                        fullWidth
                                                        value={currentPurchase.invoice_no}
                                                        onChange={(e) => setCurrentPurchase({ ...currentPurchase, invoice_no: e.target.value })}
                                                        placeholder="Enter invoice number"
                                                        size="small"
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    />
                                                </Box>

                                                {/* Invoice Date */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Invoice Date *
                                                    </Typography>
                                                    <TextField
                                                        type="date"
                                                        fullWidth
                                                        value={currentPurchase.invoice_date}
                                                        onChange={(e) => setCurrentPurchase({ ...currentPurchase, invoice_date: e.target.value })}
                                                        size="small"
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    />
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
            value={currentPurchase.branch_id}
            onChange={(e) => setCurrentPurchase({ ...currentPurchase, branch_id: e.target.value })}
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
                                                {/* Vendor */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Vendor *
                                                    </Typography>
                                                    <TextField
                                                        select
                                                        fullWidth
                                                        value={currentPurchase.vendor_id}
                                                        onChange={(e) => setCurrentPurchase({ ...currentPurchase, vendor_id: e.target.value })}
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

                                                {/* Purchase Mode */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Purchase Mode *
                                                    </Typography>
                                                    <TextField
                                                        select
                                                        fullWidth
                                                        value={currentPurchase.purchase_mode}
                                                        onChange={(e) => setCurrentPurchase({ ...currentPurchase, purchase_mode: e.target.value })}
                                                        size="small"
                                                        SelectProps={{
                                                            native: true,
                                                        }}
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    >
                                                        <option value="credit">Credit</option>
                                                        <option value="cash">Cash</option>
                                                    </TextField>
                                                </Box>

                                                {/* Header Discount % */}
                                                {/* <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Header Discount (%)
                                                    </Typography>
                                                    <TextField
                                                        type="number"
                                                        fullWidth
                                                        value={currentPurchase.hdr_discount_per}
                                                        onChange={(e) => setCurrentPurchase({ ...currentPurchase, hdr_discount_per: e.target.value })}
                                                        placeholder="Enter discount percentage"
                                                        size="small"
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    />
                                                </Box> */}

                                                {/* Header Tax Rate */}
                                                {/* <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Header Tax Rate (%)
                                                    </Typography>
                                                    <TextField
                                                        type="number"
                                                        fullWidth
                                                        value={currentPurchase.hdr_tax_rate}
                                                        onChange={(e) => setCurrentPurchase({ ...currentPurchase, hdr_tax_rate: e.target.value })}
                                                        placeholder="Enter tax rate"
                                                        size="small"
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    />
                                                </Box> */}

                                                {/* Round Off */}
                                                {/* <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Round Off
                                                    </Typography>
                                                    <TextField
                                                        type="number"
                                                        fullWidth
                                                        value={currentPurchase.round_off}
                                                        onChange={(e) => setCurrentPurchase({ ...currentPurchase, round_off: e.target.value })}
                                                        placeholder="Enter round off amount"
                                                        size="small"
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    />
                                                </Box> */}

                                                {/* Remarks */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Remarks
                                                    </Typography>
                                                    <TextField
                                                        fullWidth
                                                        multiline
                                                        rows={2}
                                                        value={currentPurchase.remarks}
                                                        onChange={(e) => setCurrentPurchase({ ...currentPurchase, remarks: e.target.value })}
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
                                                Purchase Items
                                            </Typography>

                                            {/* Add/Edit Item Row */}
                                            <Box sx={{ mb: 3, px: 2, py: 2, width: '100%', border: '1px solid #e0e0e0', borderRadius: '8px', bgcolor: '#f9f9f9' }}>
                                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>

                                                    {/* Product */}
                                                    <Box sx={{ flex: '1 1 200px', minWidth: '180px' }}>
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
                                                    <Box sx={{ flex: '1 1 150px', minWidth: '130px' }}>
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

                                                    {/* Quantity */}
                                                    <Box sx={{ flex: '0 1 100px', minWidth: '90px' }}>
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

                                                    {/* Rate */}
                                                    <Box sx={{ flex: '0 1 100px', minWidth: '90px' }}>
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

                                                    {/* Item Discount % */}
                                                    <Box sx={{ flex: '0 1 100px', minWidth: '90px' }}>
                                                        <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                                                            Disc. (%)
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

                                                    {/* Item Tax Rate */}
                                                    <Box sx={{ flex: '0 1 100px', minWidth: '90px' }}>
                                                        <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                                                            Tax (%)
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
                                            {currentPurchase.purchase_items.length > 0 && (
                                                <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                                                    <Table size="small">
                                                        <TableHead>
                                                            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                                                <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Qty</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Rate</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Disc %</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Tax %</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Net Amt</TableCell>
                                                                <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {currentPurchase.purchase_items.map((item, index) => {
                                                                const product = products.find(p => p.product_id == item.item_id);
                                                                const status = stockStatuses.find(s => s.stock_status_id == item.stock_status_id);
                                                                return (
                                                                    <TableRow key={index}>
                                                                        <TableCell>{index + 1}</TableCell>
                                                                        <TableCell>
                                                                            {product ? `${product.product_code} - ${product.product_name}` : '-'}
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            {status ? `${status.status_code}` : '-'}
                                                                        </TableCell>
                                                                        <TableCell>{item.qty}</TableCell>
                                                                        <TableCell>₹{parseFloat(item.rate).toFixed(2)}</TableCell>
                                                                        <TableCell>{parseFloat(item.item_discount_per || 0).toFixed(2)}%</TableCell>
                                                                        <TableCell>{parseFloat(item.item_tax_rate || 0).toFixed(2)}%</TableCell>
                                                                        <TableCell>₹{parseFloat(item.item_net_amount).toFixed(2)}</TableCell>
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

                                {/* Summary Card */}
                                {currentPurchase.purchase_items.length > 0 && (
                                    <Box sx={{ width: '100%', mb: 3 }}>
                                        <Card sx={{ width: '100%', bgcolor: '#f5f9ff' }}>
                                            <CardContent sx={{ p: 3 }}>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
                                                    Purchase Summary
                                                </Typography>
                                          <Grid container spacing={2}>
    <Grid item xs={6} sm={6}>
        <Typography variant="caption" color="text.secondary">Gross Amount</Typography>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
            ₹{parseFloat(headerAmounts.hdr_gross_amount).toFixed(2)}
        </Typography>
    </Grid>
    <Grid item xs={6} sm={6}>
        <Typography variant="caption" color="text.secondary">Net Bill Amount</Typography>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#1976d2' }}>
            ₹{parseFloat(headerAmounts.net_bill_amount).toFixed(2)}
        </Typography>
    </Grid>
</Grid>
                                            </CardContent>
                                        </Card>
                                    </Box>
                                )}
                            </Grid>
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
                        Delete Purchase
                    </DialogTitle>
                    <Divider />
                    <DialogContent sx={{ pt: 2 }}>
                        <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            Are you sure you want to delete purchase <strong>{deleteDialog.invoiceNo}</strong>?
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
                            onClick={handleDeletePurchase}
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