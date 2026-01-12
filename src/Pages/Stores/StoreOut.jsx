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

export default function StoresOut() {
    const [storesOut, setStoresOut] = useState([]);
    const [branches, setBranches] = useState([]);
    const [products, setProducts] = useState([]);
    const [stockStatuses, setStockStatuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [openDrawer, setOpenDrawer] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [userInfo, setUserInfo] = useState(null);
    const [currentItem, setCurrentItem] = useState({
        item_id: '',
        status_id: '',
        rate: 0,
        qty: 0,
        batch_no: ''
    });
    const [editingIndex, setEditingIndex] = useState(null);
    const [currentStoreOut, setCurrentStoreOut] = useState({
        id: null,
        trn_date: new Date().toISOString().split('T')[0],
        to_branch_id: '',
            from_branch_id: '',  // ← ADD THIS LINE
        trn_status: 'DRAFT',
        store_out_no: '',
        remarks: '',
        details: []
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [submitting, setSubmitting] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, storeOutId: null, storeOutNo: '' });

    // Fetch all stores out
    const fetchStoresOut = async () => {
        setLoading(true);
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
            } else {
                setStoresOut([]);
                showSnackbar('Failed to fetch stores out', 'error');
            }
        } catch (error) {
            console.error('Error fetching stores out:', error);
            setStoresOut([]);
            showSnackbar('Error loading stores out', 'error');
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

  useEffect(() => {
    const user = getUserInfo();  // ← ADD THIS LINE
    setUserInfo(user);           // ← ADD THIS LINE
    
    fetchStoresOut();
    fetchBranches();
    fetchProducts();
    fetchStockStatuses();
}, []);

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const handleAddStoreOut = () => {
            const user = getUserInfo();  // ← ADD THIS LINE
        setCurrentStoreOut({
            id: null,
            trn_date: new Date().toISOString().split('T')[0],
            to_branch_id: '',
               from_branch_id: user?.role_id === 1 ? '' : (user?.branch_id || ''),  // ← ADD THIS LINE
            trn_status: 'DRAFT',
            store_out_no: '',
            remarks: '',
            details: []
        });
        setEditMode(false);
        setOpenDrawer(true);
        setCurrentItem({ item_id: '', status_id: '', rate: 0, qty: 0, batch_no: '' });
        setEditingIndex(null);
    };

    const handleEditStoreOut = async (storeOut) => {
        try {
            const token = localStorage.getItem('token');
            const storeOutId = storeOut.trn_id || storeOut.store_out_id || storeOut.id;

            const response = await fetch(`${API_BASE_URL}/api/stores_out/list_by_id/${storeOutId}`, {
                method: 'GET',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const result = await response.json();
                const data = result.data || result;
                const details = result.items || result.details || []; // Look for 'items' first

                const formattedDetails = details.map(item => ({
                    item_id: item.item_id,
                    status_id: item.status_id,
                    rate: parseFloat(item.rate),
                    qty: parseFloat(item.qty),
                    batch_no: item.batch_no || '',
                    batch_id: item.batch_id || null
                }));

                setCurrentStoreOut({
                    id: storeOutId,
                    trn_date: data.trn_date ? data.trn_date.split('T')[0] : new Date().toISOString().split('T')[0],
                    to_branch_id: data.to_branch_id || '',
                       from_branch_id: data.from_branch_id || '',  // ← ADD THIS LINE
                    trn_status: data.trn_status || 'DRAFT',
                    store_out_no: data.store_out_no || '',
                    remarks: data.remarks || '',
                    details: formattedDetails
                });

                setEditMode(true);
                setOpenDrawer(true);
                setCurrentItem({ item_id: '', status_id: '', rate: 0, qty: 0, batch_no: '' });
                setEditingIndex(null);
            } else {
                showSnackbar('Failed to fetch store out details', 'error');
            }
        } catch (error) {
            console.error('Error fetching store out:', error);
            showSnackbar('Error loading store out details', 'error');
        }
    };
    const handleDeleteClick = (storeOut) => {
        setDeleteDialog({
            open: true,
            storeOutId: storeOut.trn_id || storeOut.store_out_id || storeOut.id,
            storeOutNo: storeOut.store_out_no || 'this store out'
        });
    };

    const handleCloseDeleteDialog = () => {
        setDeleteDialog({ open: false, storeOutId: null, storeOutNo: '' });
    };

    const handleDeleteStoreOut = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/stores_out/delete/${deleteDialog.storeOutId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': token,
                    'Content-Type': 'application/json',
                },
            });
            if (response.ok) {
                showSnackbar('Store out deleted successfully', 'success');
                fetchStoresOut();
            } else {
                const errorData = await response.json();
                showSnackbar(errorData.message || 'Failed to delete store out', 'error');
            }
        } catch (error) {
            console.error('Error deleting store out:', error);
            showSnackbar('Error deleting store out', 'error');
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

        setCurrentStoreOut({
            ...currentStoreOut,
            details: [...currentStoreOut.details, { ...currentItem }]
        });
        setCurrentItem({ item_id: '', status_id: '', rate: 0, qty: 0, batch_no: '' });
        showSnackbar('Item added successfully', 'success');
    };

    const handleEditItem = (index) => {
        setCurrentItem({ ...currentStoreOut.details[index] });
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

        const newDetails = [...currentStoreOut.details];
        newDetails[editingIndex] = { ...currentItem };
        setCurrentStoreOut({ ...currentStoreOut, details: newDetails });

        setCurrentItem({ item_id: '', status_id: '', rate: 0, qty: 0, batch_no: '' });
        setEditingIndex(null);
        showSnackbar('Item updated successfully', 'success');
    };

    const handleRemoveItem = (index) => {
        const newDetails = currentStoreOut.details.filter((_, i) => i !== index);
        setCurrentStoreOut({ ...currentStoreOut, details: newDetails });
    };

const handleSubmit = async () => {
    // Validations
    if (!currentStoreOut.trn_date) {
        showSnackbar('Transaction date is required', 'error');
        return;
    }
    if (!currentStoreOut.to_branch_id) {
        showSnackbar('Destination branch is required', 'error');
        return;
    }
    if (!currentStoreOut.store_out_no) {
        showSnackbar('Store out number is required', 'error');
        return;
    }
    if (currentStoreOut.details.length === 0) {
        showSnackbar('At least one item is required', 'error');
        return;
    }

    for (let i = 0; i < currentStoreOut.details.length; i++) {
        const item = currentStoreOut.details[i];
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
        
        // 🔥 NEW: Call item status API if in edit mode (just like Opening Stock)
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
            ? `${API_BASE_URL}/api/stores_out/update/${currentStoreOut.id}`
            : `${API_BASE_URL}/api/stores_out/add`;

        const method = editMode ? 'PUT' : 'POST';

        const payload = {
            trn_date: currentStoreOut.trn_date,
               from_branch_id: parseInt(currentStoreOut.from_branch_id),  // ← ADD THIS LINE
            to_branch_id: parseInt(currentStoreOut.to_branch_id),
            trn_status: currentStoreOut.trn_status,
            store_out_no: currentStoreOut.store_out_no,
            remarks: currentStoreOut.remarks,
            details: currentStoreOut.details.map(item => {
                const detail = {
                    item_id: parseInt(item.item_id),
                    status_id: parseInt(item.status_id),
                    qty: parseFloat(item.qty),
                    rate: parseFloat(item.rate)
                };

                if (item.batch_no) {
                    detail.batch_no = item.batch_no;
                }

                if (item.batch_id) {
                    detail.batch_id = item.batch_id;
                }

                return detail;
            })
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
                editMode ? 'Store out updated successfully' : 'Store out added successfully',
                'success'
            );
            setOpenDrawer(false);
            fetchStoresOut();
        } else {
            const errorData = await response.json();
            showSnackbar(errorData.message || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error submitting store out:', error);
        showSnackbar('Error saving store out', 'error');
    } finally {
        setSubmitting(false);
    }
};

    const filteredStoresOut = Array.isArray(storesOut)
        ? storesOut.filter((store) =>
            store.store_out_no?.toString().includes(searchQuery) ||
            store.remarks?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : [];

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
                                Stores Out 
                            </Typography>

                            <Box sx={{
                                display: 'flex',
                                flexDirection: { xs: 'column', sm: 'row' },
                                justifyContent: 'space-between',
                                alignItems: { xs: 'stretch', sm: 'center' },
                                gap: 2
                            }}>
                                <TextField
                                    placeholder="Search stores out..."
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
                                    onClick={handleAddStoreOut}
                                    size="medium"
                                    sx={{
                                        textTransform: 'none',
                                        px: 2.5,
                                        py: 0.75,
                                        fontSize: '0.875rem',
                                    }}
                                >
                                    Add Store Out
                                </Button>
                            </Box>
                        </Box>

                        {/* Table */}
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                                <CircularProgress />
                            </Box>
                        ) : filteredStoresOut.length === 0 ? (
                            <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
                                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                                    {searchQuery ? 'No stores out found matching your search' : 'No stores out available. Click "Add Store Out" to create one.'}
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
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Branch</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Remarks</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredStoresOut.map((store, index) => (
                                            <TableRow
                                                key={store.store_out_id || index}
                                                sx={{
                                                    bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                                                    '&:hover': { bgcolor: '#f0f0f0' },
                                                    transition: 'background-color 0.2s'
                                                }}
                                            >
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                                                <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.store_out_no || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.trn_date || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.to_branch_name || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.trn_status || '-'}</TableCell>
                                                <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{store.remarks || '-'}</TableCell>
                                                <TableCell align="right">
                                                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            startIcon={<Edit fontSize="small" />}
                                                            onClick={() => handleEditStoreOut(store)}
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
                                {editMode ? 'Edit Store Out' : 'Add New Store Out'}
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
                                                Store Out Information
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
                                                        value={currentStoreOut.trn_date}
                                                        onChange={(e) => setCurrentStoreOut({ ...currentStoreOut, trn_date: e.target.value })}
                                                        size="small"
                                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                                    />
                                                </Box>

                                                {/* To Branch Field */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        To Branch *
                                                    </Typography>
                                                    <TextField
                                                        select
                                                        fullWidth
                                                        value={currentStoreOut.to_branch_id}
                                                        onChange={(e) => setCurrentStoreOut({ ...currentStoreOut, to_branch_id: e.target.value })}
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
{/* From Branch */}
<Box sx={{ width: '100%' }}>
    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
        From Branch *
    </Typography>
    {userInfo?.role_id === 1 ? (
        // Dropdown for role_id === 1
        <TextField
            select
            fullWidth
            value={currentStoreOut.from_branch_id}
            onChange={(e) => setCurrentStoreOut({ ...currentStoreOut, from_branch_id: e.target.value })}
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
                                                {/* Transaction Status Field */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Transaction Status *
                                                    </Typography>
                                                    <TextField
                                                        select
                                                        fullWidth
                                                        value={currentStoreOut.trn_status}
                                                        onChange={(e) => setCurrentStoreOut({ ...currentStoreOut, trn_status: e.target.value })}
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

                                                {/* Store Out Number Field */}
                                                <Box sx={{ width: '100%' }}>
                                                    <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', mb: 1 }}>
                                                        Store Out Number *
                                                    </Typography>
                                                    <TextField
                                                        fullWidth
                                                        value={currentStoreOut.store_out_no}
                                                        onChange={(e) => setCurrentStoreOut({ ...currentStoreOut, store_out_no: e.target.value })}
                                                        placeholder="Enter store out number"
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
                                                        value={currentStoreOut.remarks}
                                                        onChange={(e) => setCurrentStoreOut({ ...currentStoreOut, remarks: e.target.value })}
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
                                                Store Out Items
                                            </Typography>

                                            {/* Add/Edit Item Row */}
                                            <Box sx={{ mb: 3, px: 2, py: 2, width: '100%', border: '1px solid #e0e0e0', borderRadius: '8px', bgcolor: '#f9f9f9' }}>
                                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>

                                                    {/* Product */}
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

                                                    {/* Stock Status */}
                                                    <Box sx={{ flex: '1 1 150px', minWidth: '130px' }}>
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

                                                    {/* Batch No */}
                                                    <Box sx={{ flex: '0 1 120px', minWidth: '100px' }}>
                                                        <Typography variant="caption" sx={{ fontWeight: 500, display: 'block', mb: 0.5 }}>
                                                            Batch No
                                                        </Typography>
                                                        <TextField
                                                            fullWidth
                                                            size="small"
                                                            value={currentItem.batch_no}
                                                            onChange={(e) =>
                                                                setCurrentItem({ ...currentItem, batch_no: e.target.value })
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
                                            {currentStoreOut.details.length > 0 && (
                                                <TableContainer sx={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                                                    <Table size="small">
                                                        <TableHead>
                                                            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                                                                <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Quantity</TableCell>
                                                                <TableCell sx={{ fontWeight: 600 }}>Rate</TableCell>
                                                               
                                                                <TableCell sx={{ fontWeight: 600 }}>Batch No</TableCell>
                                                                <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {currentStoreOut.details.map((item, index) => {
                                                                const product = products.find(p => p.product_id == item.item_id);
                                                                const status = stockStatuses.find(s => s.stock_status_id == item.status_id);
                                                                return (
                                                                    <TableRow key={index}>
                                                                        <TableCell>{index + 1}</TableCell>
                                                                        <TableCell>
                                                                            {product ? `${product.product_code} - ${product.product_name}` : '-'}
                                                                        </TableCell>
                                                                        <TableCell>
                                                                            {status ? `${status.status_code} - ${status.status_name}` : '-'}
                                                                        </TableCell>
                                                                        <TableCell>{item.qty}</TableCell>
                                                                        <TableCell>{parseFloat(item.rate).toFixed(2)}</TableCell>
                                                             
                                                                        <TableCell>{item.batch_no || '-'}</TableCell>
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
                        Delete Store Out
                    </DialogTitle>
                    <Divider />
                    <DialogContent sx={{ pt: 2 }}>
                        <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                            Are you sure you want to delete <strong>{deleteDialog.storeOutNo}</strong>?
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
                            onClick={handleDeleteStoreOut}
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