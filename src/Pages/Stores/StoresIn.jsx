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

export default function StoresIn() {
    const [storesIn, setStoresIn] = useState([]);
    const [branches, setBranches] = useState([]);
    const [products, setProducts] = useState([]);
    const [stockStatuses, setStockStatuses] = useState([]);
    const [storesOut, setStoresOut] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [openDrawer, setOpenDrawer] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [incomingStoresOut, setIncomingStoresOut] = useState([]);
    const [incomingLoading, setIncomingLoading] = useState(false);
    const [userInfo, setUserInfo] = useState(null);
    const [isProceedMode, setIsProceedMode] = useState(false);
    
    const [currentItem, setCurrentItem] = useState({
        item_id: '',
        status_id: '',
        rate: 0,
        qty: 0,
        received_qty: 0,
    });
    const [editingIndex, setEditingIndex] = useState(null);
    const [currentStoreIn, setCurrentStoreIn] = useState({
        id: null,
        trn_date: new Date().toISOString().split('T')[0],
        from_branch_id: '',
        to_branch_id: '',  // ADD THIS
        trn_status: 'DRAFT',
        store_in_no: '',
        ref_store_out_id: '',
        remarks: '',
        details: []
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [submitting, setSubmitting] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, storeInId: null, storeInNo: '' });

    // Fetch all stores in
    const fetchStoresIn = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/stores_in/list`, {
                method: 'GET',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    setStoresIn(data);
                } else if (data.data && Array.isArray(data.data)) {
                    setStoresIn(data.data);
                } else {
                    setStoresIn([]);
                }
            } else {
                setStoresIn([]);
                showSnackbar('Failed to fetch stores in', 'error');
            }
        } catch (error) {
            console.error('Error fetching stores in:', error);
            setStoresIn([]);
            showSnackbar('Error loading stores in', 'error');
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

    // Fetch stores out for reference
    const fetchStoresOut = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/stores_out/list`, {
                method: 'GET',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    setStoresOut(data);
                } else if (data.data && Array.isArray(data.data)) {
                    setStoresOut(data.data);
                } else {
                    setStoresOut([]);
                }
            }
        } catch (error) {
            console.error('Error fetching stores out:', error);
            setStoresOut([]);
        }
    };

 useEffect(() => {
    const user = getUserInfo();
    setUserInfo(user);
    
    fetchStoresIn();
    fetchBranches();
    fetchProducts();
    fetchStockStatuses();
    fetchStoresOut();
    fetchIncomingStoresOut();
}, []);

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };
const handleAddStoreIn = () => {
    const user = getUserInfo();
    setCurrentStoreIn({
        id: null,
        trn_date: new Date().toISOString().split('T')[0],
        from_branch_id: '',
        to_branch_id: user?.role_id === 1 ? '' : (user?.branch_id || ''),  // ADD THIS
        trn_status: 'DRAFT',
        store_in_no: '',
        ref_store_out_id: '',
        remarks: '',
        details: []
    });
    setEditMode(false);
    setIsProceedMode(false);
    setOpenDrawer(true);
    setCurrentItem({
        item_id: '',
        status_id: '',
        rate: 0,
        qty: 0,
        received_qty: 0,
        selected: false
    });
    setEditingIndex(null);
};

    const handleEditStoreIn = async (storeIn) => {
        try {
            const token = localStorage.getItem('token');
            const storeInId = storeIn.trn_id || storeIn.store_in_id || storeIn.id;

            const response = await fetch(`${API_BASE_URL}/api/stores_in/list_by_id/${storeInId}`, {
                method: 'GET',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const result = await response.json();
                const data = result.data || result;
                const details = result.items || result.details || [];

                const formattedDetails = details.map(item => ({
                    item_id: item.item_id,
                    status_id: item.status_id,
                    rate: parseFloat(item.rate),
                    qty: parseFloat(item.qty),

                }));

                setCurrentStoreIn({
                    id: storeInId,
                    trn_date: data.trn_date ? data.trn_date.split('T')[0] : new Date().toISOString().split('T')[0],
                    from_branch_id: data.from_branch_id || '',
                     to_branch_id: data.to_branch_id || '',  // ADD THIS
                    trn_status: data.trn_status || 'DRAFT',
                    store_in_no: data.store_in_no || '',
                    ref_store_out_id: data.ref_store_out_id || '',
                    remarks: data.remarks || '',
                    details: formattedDetails
                });

                setEditMode(true);
                setIsProceedMode(false); // ADD THIS LINE
                setOpenDrawer(true);
                setCurrentItem({
                    item_id: '',
                    status_id: '',
                    rate: 0,
                    qty: 0,
                    received_qty: 0,
                    selected: false
                });
                setEditingIndex(null);
            } else {
                showSnackbar('Failed to fetch store in details', 'error');
            }
        } catch (error) {
            console.error('Error fetching store in:', error);
            showSnackbar('Error loading store in details', 'error');
        }
    };

    const handleDeleteClick = (storeIn) => {
        setDeleteDialog({
            open: true,
            storeInId: storeIn.trn_id || storeIn.store_in_id || storeIn.id,
            storeInNo: storeIn.store_in_no || 'this store in'
        });
    };

    const handleCloseDeleteDialog = () => {
        setDeleteDialog({ open: false, storeInId: null, storeInNo: '' });
    };

    const handleDeleteStoreIn = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/stores_in/delete/${deleteDialog.storeInId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });
            if (response.ok) {
                showSnackbar('Store in deleted successfully', 'success');
                fetchStoresIn();
            } else {
                const errorData = await response.json();
                showSnackbar(errorData.message || 'Failed to delete store in', 'error');
            }
        } catch (error) {
            console.error('Error deleting store in:', error);
            showSnackbar('Error deleting store in', 'error');
        } finally {
            handleCloseDeleteDialog();
        }
    };

    const handleAddItem = () => {
        if (!currentItem.item_id) {
            showSnackbar('Please select a product', 'error');
            return;
        }
        if (!currentItem.status_id) {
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

        setCurrentStoreIn({
            ...currentStoreIn,
            details: [...currentStoreIn.details, { ...currentItem }]
        });
        setCurrentItem({
            item_id: '',
            status_id: '',
            rate: 0,
            qty: 0,
            received_qty: 0,
            selected: false
        });
        showSnackbar('Item added successfully', 'success');
    };

    const handleEditItem = (index) => {
        setCurrentItem({ ...currentStoreIn.details[index] });
        setEditingIndex(index);
    };

    const handleUpdateItem = () => {
        if (!currentItem.item_id) {
            showSnackbar('Please select a product', 'error');
            return;
        }
        if (!currentItem.status_id) {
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

        const newDetails = [...currentStoreIn.details];
        newDetails[editingIndex] = { ...currentItem };
        setCurrentStoreIn({ ...currentStoreIn, details: newDetails });
        setCurrentItem({
            item_id: '',
            status_id: '',
            rate: 0,
            qty: 0,
            received_qty: 0,
            selected: false
        });
        setEditingIndex(null);
        showSnackbar('Item updated successfully', 'success');
    };

    const handleRemoveItem = (index) => {
        const newDetails = currentStoreIn.details.filter((_, i) => i !== index);
        setCurrentStoreIn({ ...currentStoreIn, details: newDetails });
    };

  const handleSubmit = async () => {
    // Filter only selected items in proceed mode
    const detailsToSubmit = isProceedMode
        ? currentStoreIn.details.filter(item => item.selected)
        : currentStoreIn.details;

    if (detailsToSubmit.length === 0) {
        showSnackbar(isProceedMode ? 'Please select at least one item to proceed' : 'At least one item is required', 'error');
        return;
    }

    // Validations
    if (!currentStoreIn.trn_date) {
        showSnackbar('Transaction date is required', 'error');
        return;
    }
    if (!currentStoreIn.from_branch_id) {
        showSnackbar('Source branch is required', 'error');
        return;
    }
    if (!currentStoreIn.to_branch_id) {  // ADD THIS
        showSnackbar('Destination branch is required', 'error');
        return;
    }
    if (!currentStoreIn.store_in_no) {
        showSnackbar('Store in number is required', 'error');
        return;
    }

    for (let i = 0; i < currentStoreIn.details.length; i++) {
        const item = currentStoreIn.details[i];
        if (!item.item_id) {
            showSnackbar(`Item ${i + 1}: Product is required`, 'error');
            return;
        }
        if (!item.status_id) {
            showSnackbar(`Item ${i + 1}: Stock status is required`, 'error');
            return;
        }
        if (!item.rate || item.rate <= 0) {
            showSnackbar(`Item ${i + 1}: Valid rate is required`, 'error');
            return;
        }
        if (!item.qty || item.qty <= 0) {
            showSnackbar(`Item ${i + 1}: Valid quantity is required`, 'error');
            return;
        }
    }

    setSubmitting(true);
    try {
        const token = localStorage.getItem('token');

        if (editMode) {
            await fetch(`${API_BASE_URL}/api/common_api/item_status/custom_list`, {
                method: 'POST',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fields: ["stock_status_id", "status_code", "status_name", "status_type", "is_saleable", "affects_stock"]
                }),
            });
        }

        const url = editMode
            ? `${API_BASE_URL}/api/stores_in/update/${currentStoreIn.id}`
            : `${API_BASE_URL}/api/stores_in/add`;

        const method = editMode ? 'PUT' : 'POST';

        const payload = {
            trn_date: currentStoreIn.trn_date,
            from_branch_id: parseInt(currentStoreIn.from_branch_id),
            to_branch_id: parseInt(currentStoreIn.to_branch_id),  // ADD THIS LINE
            trn_status: currentStoreIn.trn_status,
            store_in_no: currentStoreIn.store_in_no,
            remarks: currentStoreIn.remarks,
            details: detailsToSubmit.map(item => ({
                item_id: parseInt(item.item_id),
                status_id: parseInt(item.status_id),
                qty: isProceedMode ? parseFloat(item.received_qty || 0) : parseFloat(item.qty),
                rate: parseFloat(item.rate)
            }))
        };

        if (currentStoreIn.ref_store_out_id) {
            payload.ref_store_out_id = parseInt(currentStoreIn.ref_store_out_id);
        }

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
                editMode ? 'Store in updated successfully' : 'Store in added successfully',
                'success'
            );
            setOpenDrawer(false);
            fetchStoresIn();
            // Refresh incoming list if in proceed mode
            if (isProceedMode) {
                fetchIncomingStoresOut();
            }
        } else {
            const errorData = await response.json();
            showSnackbar(errorData.message || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error submitting store in:', error);
        showSnackbar('Error saving store in', 'error');
    } finally {
        setSubmitting(false);
    }
};

    const filteredStoresIn = Array.isArray(storesIn)
        ? storesIn.filter((store) =>
            store.store_in_no?.toString().includes(searchQuery) ||
            store.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : [];

    const fetchIncomingStoresOut = async () => {
        setIncomingLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/stores_in/incoming_from_store_out`, {
                method: 'GET',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success && Array.isArray(data.data)) {
                    setIncomingStoresOut(data.data);
                } else {
                    setIncomingStoresOut([]);
                }
            } else {
                setIncomingStoresOut([]);
                showSnackbar('Failed to fetch incoming stores out', 'error');
            }
        } catch (error) {
            console.error('Error fetching incoming stores out:', error);
            setIncomingStoresOut([]);
            showSnackbar('Error loading incoming stores out', 'error');
        } finally {
            setIncomingLoading(false);
        }
    };
const handleProceedIncoming = async (storeOut) => {
    try {
        setIncomingLoading(true);
        const token = localStorage.getItem('token');
        const user = getUserInfo();  // ADD THIS

        const response = await fetch(`${API_BASE_URL}/api/stores_out/list_by_id/${storeOut.store_out_id}`, {
            method: 'GET',
            headers: {
                'Authorization': token,
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const result = await response.json();
            const data = result.data || result;
            const items = result.items || [];

            const formattedDetails = items.map(item => ({
                item_id: item.item_id,
                status_id: item.status_id,
                rate: parseFloat(item.rate),
                qty: parseFloat(item.qty),
                received_qty: 0,
                selected: false
            }));

            setCurrentStoreIn({
                id: null,
                trn_date: new Date().toISOString().split('T')[0],
                from_branch_id: storeOut.from_branch_id || '',
                to_branch_id: user?.role_id === 1 ? '' : (user?.branch_id || ''),  // ADD THIS
                trn_status: 'DRAFT',
                store_in_no: '',
                ref_store_out_id: storeOut.store_out_id,
                remarks: `From Store Out: ${storeOut.store_out_no}`,
                details: formattedDetails
            });

            setEditMode(false);
            setIsProceedMode(true);
            setOpenDrawer(true);
            setCurrentItem({
                item_id: '',
                status_id: '',
                rate: 0,
                qty: 0,
                received_qty: 0
            });
            setEditingIndex(null);

            showSnackbar('Store out details loaded successfully', 'success');
        } else {
            showSnackbar('Failed to fetch store out details', 'error');
        }
    } catch (error) {
        console.error('Error fetching store out:', error);
        showSnackbar('Error loading store out details', 'error');
    } finally {
        setIncomingLoading(false);
    }
};
    const handleSelectAll = (event) => {
        const isChecked = event.target.checked;
        const newDetails = currentStoreIn.details.map(item => ({
            ...item,
            selected: isChecked
        }));
        setCurrentStoreIn({ ...currentStoreIn, details: newDetails });
    };

    const handleItemSelect = (index, isChecked) => {
        const newDetails = [...currentStoreIn.details];
        newDetails[index] = { ...newDetails[index], selected: isChecked };
        setCurrentStoreIn({ ...currentStoreIn, details: newDetails });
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
                                Stores In
                            </Typography>

                            <Box sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                justifyContent: 'space-between',
                                alignItems: { xs: 'stretch', sm: 'center' },
                                gap: 2
                            }}>
                                <TextField
                                    placeholder="Search stores in..."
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
                                    onClick={handleAddStoreIn}
                                    size="medium"
                                    sx={{
                                        textTransform: 'none',
                                        px: 2.5,
                                        py: 0.75,
                                        fontSize: '0.875rem',
                                    }}
                                >
                                    Add Store In
                                </Button>
                            </Box>
                        </Box>

                        {/* Stores In Table */}
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                                <CircularProgress />
                            </Box>
                        ) : filteredStoresIn.length === 0 ? (
                            <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                                    {searchQuery ? 'No stores in found matching your search' : 'No stores in available. Click "Add Store In" to create one.'}
                                </Typography>
                            </Paper>
                        ) : (
                            <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Store In No</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>From Branch</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Remarks</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredStoresIn.map((store, index) => (
                                            <TableRow
                                                key={store.store_in_id || index}
                                                sx={{
                                                    bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                                                    '&:hover': { bgcolor: '#f0f0f0' },
                                                    transition: 'background-color 0.2s'
                                                }}
                                            >
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                                                <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.store_in_no || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.trn_date || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.from_branch_name || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.trn_status || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.remarks || '-'}</TableCell>
                                                <TableCell align="right">
                                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            startIcon={<Edit fontSize="small" />}
                                                            onClick={() => handleEditStoreIn(store)}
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
                                                            onClick={() => handleDeleteClick(store)}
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

                        {/* Incoming Stores Out List */}
                        <Box sx={{ mt: 4 }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 600,
                                    mb: 2,
                                    color: '#1a1a1a',
                                    fontSize: { xs: '1.1rem', sm: '1.25rem' }
                                }}
                            >
                                Incoming List from Store Out
                            </Typography>

                            {incomingLoading ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                    <CircularProgress />
                                </Box>
                            ) : incomingStoresOut.length === 0 ? (
                                <Paper sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center', borderRadius: '12px' }}>
                                    <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                                        No incoming stores out available
                                    </Typography>
                                </Paper>
                            ) : (
                                <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                                    <Table>
                                        <TableHead>
                                            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                                <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                                                <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Store Out No</TableCell>
                                                <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Date</TableCell>
                                                <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>From Branch</TableCell>
                                                <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                                                <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Remarks</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {incomingStoresOut.map((storeOut, index) => (
                                                <TableRow
                                                    key={storeOut.store_out_id || index}
                                                    sx={{
                                                        bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                                                        '&:hover': { bgcolor: '#f0f0f0' },
                                                        transition: 'background-color 0.2s'
                                                    }}
                                                >
                                                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                                                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{storeOut.store_out_no || '-'}</TableCell>
                                                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                                        {storeOut.trn_date ? new Date(storeOut.trn_date).toLocaleDateString() : '-'}
                                                    </TableCell>
                                                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{storeOut.from_branch_name || '-'}</TableCell>
                                                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{storeOut.trn_status || '-'}</TableCell>
                                                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{storeOut.remarks || '-'}</TableCell>
                                                    <TableCell align="right">
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            onClick={() => handleProceedIncoming(storeOut)}
                                                            sx={{
                                                                textTransform: 'none',
                                                                bgcolor: '#4caf50',
                                                                fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                                                px: { xs: 1.5, sm: 2 },
                                                                py: 0.5,
                                                                '&:hover': {
                                                                    bgcolor: '#45a049',
                                                                }
                                                            }}
                                                        >
                                                            Proceed
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </Box>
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
                                {editMode ? 'Edit Store In' : 'Add New Store In'}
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
                                                Store In Information
                                            </Typography>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, width: '100%' }}>
                                                {/* Transaction Date Field */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Transaction Date *
                                                    </Typography>
                                                    <TextField
                                                        type="date"
                                                        fullWidth
                                                        value={currentStoreIn.trn_date}
                                                        onChange={(e) => setCurrentStoreIn({ ...currentStoreIn, trn_date: e.target.value })}
                                                        size="small"
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    />
                                                </Box>

                                                {/* From Branch Field */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        From Branch *
                                                    </Typography>
                                                    <TextField
                                                        select
                                                        fullWidth
                                                        value={currentStoreIn.from_branch_id}
                                                        onChange={(e) => setCurrentStoreIn({ ...currentStoreIn, from_branch_id: e.target.value })}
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
{/* To Branch */}
<Box sx={{ width: '100%' }}>
    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
        To Branch *
    </Typography>
    {userInfo?.role_id === 1 ? (
        // Dropdown for role_id === 1
        <TextField
            select
            fullWidth
            value={currentStoreIn.to_branch_id}
            onChange={(e) => setCurrentStoreIn({ ...currentStoreIn, to_branch_id: e.target.value })}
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
        // Read-only display for other roles - shows the logged-in user's branch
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
                                                {/* Transaction Status Field */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Transaction Status *
                                                    </Typography>
                                                    <TextField
                                                        select
                                                        fullWidth
                                                        value={currentStoreIn.trn_status}
                                                        onChange={(e) => setCurrentStoreIn({ ...currentStoreIn, trn_status: e.target.value })}
                                                        size="small"
                                                        SelectProps={{
                                                            native: true,
                                                        }}
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    >
                                                        <option value="DRAFT">DRAFT</option>
                                                        <option value="POSTED">POSTED</option>
                                                        <option value="CANCELLED">CANCELLED</option>
                                                    </TextField>
                                                </Box>

                                                {/* Store In Number Field */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Store In Number *
                                                    </Typography>
                                                    <TextField
                                                        fullWidth
                                                        value={currentStoreIn.store_in_no}
                                                        onChange={(e) => setCurrentStoreIn({ ...currentStoreIn, store_in_no: e.target.value })}
                                                        placeholder="Enter store in number"
                                                        size="small"
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    />
                                                </Box>

                                      {/* Reference Store Out ID Field */}
<Box sx={{ width: '100%' }}>
    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
        Reference Store Out ID (Optional)
    </Typography>
    <TextField
        fullWidth
        type="number"
        value={currentStoreIn.ref_store_out_id}
        onChange={(e) => setCurrentStoreIn({ ...currentStoreIn, ref_store_out_id: e.target.value })}
        placeholder="Enter reference store out ID"
        size="small"
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
    />
</Box>
                                                {/* Remarks Field */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Remarks
                                                    </Typography>
                                                    <TextField
                                                        fullWidth
                                                        multiline
                                                        rows={2}
                                                        value={currentStoreIn.remarks}
                                                        onChange={(e) => setCurrentStoreIn({ ...currentStoreIn, remarks: e.target.value })}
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
                                                Store In Items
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
                                                    <Box sx={{ flex: '1 1 140px', minWidth: '120px' }}>
                                                        <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                                                            Stock Status *
                                                        </Typography>
                                                        <TextField
                                                            select
                                                            fullWidth
                                                            size="small"
                                                            value={currentItem.status_id}
                                                            onChange={(e) =>
                                                                setCurrentItem({ ...currentItem, status_id: e.target.value })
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
                                                    <Box sx={{ flex: '0 1 90px', minWidth: '80px' }}>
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
                                                    <Box sx={{ flex: '0 1 90px', minWidth: '80px' }}>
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
                                            {currentStoreIn.details.length > 0 && (
                                                <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                                                    <Table size="small">
                                                        <TableHead>
                                                            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                                                {isProceedMode && (
                                                                    <TableCell sx={{ fontWeight: 600, width: '50px' }}>
                                                                        <input
                                                                            type="checkbox"
                                                                            onChange={handleSelectAll}
                                                                            checked={currentStoreIn.details.length > 0 && currentStoreIn.details.every(item => item.selected)}
                                                                        />
                                                                    </TableCell>
                                                                )}
                                                                <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Qty</TableCell>
                                                                {isProceedMode && <TableCell sx={{ fontWeight: 600 }}>Received Qty</TableCell>} {/* ADD THIS */}
                                                                <TableCell sx={{ fontWeight: 600 }}>Rate</TableCell>

                                                                <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {currentStoreIn.details.map((item, index) => {
                                                                const product = products.find(p => p.product_id == item.item_id);
                                                                const status = stockStatuses.find(s => s.stock_status_id == item.status_id);
                                                                return (
                                                                    <TableRow key={index}>
                                                                        {isProceedMode && (
                                                                            <TableCell>
                                                                                <input
                                                                                    type="checkbox"
                                                                                    checked={item.selected || false}
                                                                                    onChange={(e) => handleItemSelect(index, e.target.checked)}
                                                                                />
                                                                            </TableCell>
                                                                        )}
                                                                        <TableCell>{index + 1}</TableCell>
                                                                        <TableCell>
                                                                            {product ? `${product.product_code} - ${product.product_name}` : '-'}
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            {status ? `${status.status_code} - ${status.status_name}` : '-'}
                                                                        </TableCell>
                                                                        <TableCell>{item.qty}</TableCell>
                                                                        {isProceedMode && (
                                                                            <TableCell>
                                                                                <TextField
                                                                                    type="number"
                                                                                    size="small"
                                                                                    value={item.received_qty || 0}
                                                                                    onChange={(e) => {
                                                                                        const newDetails = [...currentStoreIn.details];
                                                                                        newDetails[index] = { ...newDetails[index], received_qty: parseFloat(e.target.value) || 0 };
                                                                                        setCurrentStoreIn({ ...currentStoreIn, details: newDetails });
                                                                                    }}
                                                                                    disabled={!item.selected}
                                                                                    sx={{ width: '80px' }}
                                                                                />
                                                                            </TableCell>
                                                                        )}
                                                                        <TableCell>{parseFloat(item.rate).toFixed(2)}</TableCell>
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
                        Delete Store In
                    </DialogTitle>
                    <Divider />
                    <DialogContent sx={{ pt: 2 }}>
                        <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            Are you sure you want to delete <strong>{deleteDialog.storeInNo}</strong>?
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
                            onClick={handleDeleteStoreIn}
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