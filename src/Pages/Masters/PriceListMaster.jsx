import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Drawer,
  Alert,
  Snackbar,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Chip,
  IconButton,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Close,
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { StaticDateTimePicker } from '@mui/x-date-pickers/StaticDateTimePicker';
import dayjs from 'dayjs';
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

export default function PriceListMaster() {
  const [priceLists, setPriceLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentPriceList, setCurrentPriceList] = useState({
    id: null,
    price_list_name: '',
    price_list_desc: '',
    is_active: 0,
    effective_from: null,
    effective_to: null,
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, priceListId: null, priceListName: '' });
  const [openFromDialog, setOpenFromDialog] = useState(false);
  const [openToDialog, setOpenToDialog] = useState(false);

  // Fetch all price lists
  const fetchPriceLists = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/price_list/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setPriceLists(data);
        } else if (data.price_lists && Array.isArray(data.price_lists)) {
          setPriceLists(data.price_lists);
        } else if (data.data && Array.isArray(data.data)) {
          setPriceLists(data.data);
        } else {
          setPriceLists([]);
        }
      } else {
        setPriceLists([]);
        showSnackbar('Failed to fetch price lists', 'error');
      }
    } catch (error) {
      console.error('Error fetching price lists:', error);
      setPriceLists([]);
      showSnackbar('Error loading price lists', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPriceLists();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddPriceList = () => {
    setCurrentPriceList({
      id: null,
      price_list_name: '',
      price_list_desc: '',
      is_active: 0,
      effective_from: null,
      effective_to: null,
    });
    setEditMode(false);
    setOpenDrawer(true);
  };

  const handleEditPriceList = async (priceList) => {
    try {
      const token = localStorage.getItem('token');
      const priceListId = priceList.price_list_id || priceList.id;
      const response = await fetch(`${API_BASE_URL}/api/price_list/list_by_id/${priceListId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentPriceList({
          id: priceListId,
          price_list_name: data.price_list_name || priceList.price_list_name,
          price_list_desc: data.price_list_desc || priceList.price_list_desc,
          is_active: data.is_active !== undefined ? data.is_active : priceList.is_active,
          effective_from: data.effective_from ? dayjs(data.effective_from) : (priceList.effective_from ? dayjs(priceList.effective_from) : null),
          effective_to: data.effective_to ? dayjs(data.effective_to) : (priceList.effective_to ? dayjs(priceList.effective_to) : null),
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch price list details', 'error');
      }
    } catch (error) {
      console.error('Error fetching price list:', error);
      showSnackbar('Error loading price list details', 'error');
    }
  };

  const handleDeleteClick = (priceList) => {
    const priceListId = priceList.price_list_id || priceList.id;
    setDeleteDialog({ open: true, priceListId: priceListId, priceListName: priceList.price_list_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, priceListId: null, priceListName: '' });
  };

  const handleDeletePriceList = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/price_list/delete/${deleteDialog.priceListId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        showSnackbar('Price list deleted successfully', 'success');
        fetchPriceLists();
      } else {
        showSnackbar('Failed to delete price list', 'error');
      }
    } catch (error) {
      console.error('Error deleting price list:', error);
      showSnackbar('Error deleting price list', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentPriceList.price_list_name.trim()) {
      showSnackbar('Price list name is required', 'error');
      return;
    }
    if (!currentPriceList.effective_from) {
      showSnackbar('Effective from date is required', 'error');
      return;
    }
    if (!currentPriceList.effective_to) {
      showSnackbar('Effective to date is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode
        ? `${API_BASE_URL}/api/price_list/update/${currentPriceList.id}`
        : `${API_BASE_URL}/api/price_list/add`;

      const method = editMode ? 'PUT' : 'POST';

      const payload = {
        price_list_name: currentPriceList.price_list_name,
        price_list_desc: currentPriceList.price_list_desc,
        is_active: currentPriceList.is_active,
        effective_from: currentPriceList.effective_from ? dayjs(currentPriceList.effective_from).format('YYYY-MM-DD HH:mm:ss') : null,
        effective_to: currentPriceList.effective_to ? dayjs(currentPriceList.effective_to).format('YYYY-MM-DD HH:mm:ss') : null,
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
          editMode ? 'Price list updated successfully' : 'Price list added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchPriceLists();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting price list:', error);
      showSnackbar('Error saving price list', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredPriceLists = Array.isArray(priceLists)
    ? priceLists.filter((priceList) =>
        priceList.price_list_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        priceList.price_list_desc?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <ThemeProvider theme={lightTheme}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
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
              Price List Master
            </Typography>

            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: 2
            }}>
              <TextField
                placeholder="Search price lists..."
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
                onClick={handleAddPriceList}
                size="medium"
                sx={{
                  textTransform: 'none',
                  px: 2.5,
                  py: 0.75,
                  fontSize: '0.875rem',
                }}
              >
                Add Price List
              </Button>
            </Box>
          </Box>

          {/* Table */}
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : filteredPriceLists.length === 0 ? (
            <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
              <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                {searchQuery ? 'No price lists found matching your search' : 'No price lists available. Click "Add Price List" to create one.'}
              </Typography>
            </Paper>
          ) : (
            <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Price List Name</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Description</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Effective From</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Effective To</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPriceLists.map((priceList, index) => (
                    <TableRow
                      key={priceList.price_list_id || priceList.id}
                      sx={{
                        bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                        '&:hover': { bgcolor: '#f0f0f0' },
                        transition: 'background-color 0.2s'
                      }}
                    >
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{priceList.price_list_name}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{priceList.price_list_desc || '-'}</TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                        {priceList.effective_from ? dayjs(priceList.effective_from).format('DD-MM-YYYY HH:mm') : '-'}
                      </TableCell>
                      <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                        {priceList.effective_to ? dayjs(priceList.effective_to).format('DD-MM-YYYY HH:mm') : '-'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={priceList.is_active === 1 ? 'Active' : 'Inactive'}
                          size="small"
                          sx={{
                            bgcolor: priceList.is_active === 1 ? '#e8f5e9' : '#ffebee',
                            color: priceList.is_active === 1 ? '#2e7d32' : '#c62828',
                            fontWeight: 500,
                            fontSize: { xs: '0.7rem', sm: '0.75rem' },
                            height: { xs: '20px', sm: '24px' }
                          }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Edit fontSize="small" />}
                            onClick={() => handleEditPriceList(priceList)}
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
                            onClick={() => handleDeleteClick(priceList)}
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

          {/* Side Drawer */}
          <Drawer
            anchor="right"
            open={openDrawer}
            onClose={() => setOpenDrawer(false)}
            PaperProps={{
              sx: {
                width: { xs: '100%', sm: 450 },
                marginTop: '64px',
                height: 'calc(100% - 64px)'
              }
            }}
          >
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              {/* Drawer Header */}
              <Box sx={{
                p: 2,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #e0e0e0'
              }}>
                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                  {editMode ? 'Edit Price List' : 'Add New Price List'}
                </Typography>
                <IconButton onClick={() => setOpenDrawer(false)} size="small">
                  <Close />
                </IconButton>
              </Box>

              {/* Drawer Content */}
              <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5, overflowY: 'auto' }}>
                <TextField
                  autoFocus
                  label="Price List Name"
                  fullWidth
                  required
                  value={currentPriceList.price_list_name}
                  onChange={(e) => setCurrentPriceList({ ...currentPriceList, price_list_name: e.target.value })}
                  placeholder="Enter price list name"
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    }
                  }}
                />
                <TextField
                  label="Description"
                  fullWidth
                  multiline
                  rows={3}
                  value={currentPriceList.price_list_desc}
                  onChange={(e) => setCurrentPriceList({ ...currentPriceList, price_list_desc: e.target.value })}
                  placeholder="Enter description"
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    }
                  }}
                />

                <TextField
                  label="Effective From"
                  value={currentPriceList.effective_from ? dayjs(currentPriceList.effective_from).format('DD-MM-YYYY HH:mm') : ''}
                  onClick={() => setOpenFromDialog(true)}
                  size="small"
                  fullWidth
                  required
                  InputProps={{
                    readOnly: true,
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }
                  }}
                />

                <TextField
                  label="Effective To"
                  value={currentPriceList.effective_to ? dayjs(currentPriceList.effective_to).format('DD-MM-YYYY HH:mm') : ''}
                  onClick={() => setOpenToDialog(true)}
                  size="small"
                  fullWidth
                  required
                  InputProps={{
                    readOnly: true,
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }
                  }}
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={currentPriceList.is_active === 1}
                      onChange={(e) => setCurrentPriceList({ ...currentPriceList, is_active: e.target.checked ? 1 : 0 })}
                      color="primary"
                    />
                  }
                  label="Active Status"
                />
              </Box>

              {/* Drawer Footer */}
              <Box sx={{
                p: 2,
                borderTop: '1px solid #e0e0e0',
                display: 'flex',
                gap: 1.5
              }}>
                <Button
                  onClick={() => setOpenDrawer(false)}
                  variant="outlined"
                  fullWidth
                  size="medium"
                  sx={{
                    textTransform: 'none',
                    py: 1
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  variant="contained"
                  disabled={submitting}
                  fullWidth
                  size="medium"
                  sx={{
                    textTransform: 'none',
                    py: 1
                  }}
                >
                  {submitting ? 'Saving...' : editMode ? 'Update' : 'Add'}
                </Button>
              </Box>
            </Box>
          </Drawer>

          {/* Date Time Picker Dialogs */}
          <Dialog open={openFromDialog} onClose={() => setOpenFromDialog(false)} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 600 }}>Select Effective From Date</DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <StaticDateTimePicker
                value={currentPriceList.effective_from}
                onChange={(newValue) => {
                  setCurrentPriceList({ ...currentPriceList, effective_from: newValue });
                }}
                format="DD-MM-YYYY HH:mm"
              />
            </DialogContent>
            <Divider />
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setOpenFromDialog(false)} variant="outlined" sx={{ textTransform: 'none' }}>
                Cancel
              </Button>
              <Button 
                onClick={() => setOpenFromDialog(false)} 
                variant="contained"
                disabled={!currentPriceList.effective_from}
                sx={{ textTransform: 'none' }}
              >
                Done
              </Button>
            </DialogActions>
          </Dialog>

          <Dialog open={openToDialog} onClose={() => setOpenToDialog(false)} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 600 }}>Select Effective To Date</DialogTitle>
            <Divider />
            <DialogContent sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <StaticDateTimePicker
                value={currentPriceList.effective_to}
                onChange={(newValue) => {
                  setCurrentPriceList({ ...currentPriceList, effective_to: newValue });
                }}
                format="DD-MM-YYYY HH:mm"
              />
            </DialogContent>
            <Divider />
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setOpenToDialog(false)} variant="outlined" sx={{ textTransform: 'none' }}>
                Cancel
              </Button>
              <Button 
                onClick={() => setOpenToDialog(false)} 
                variant="contained"
                disabled={!currentPriceList.effective_to}
                sx={{ textTransform: 'none' }}
              >
                Done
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
              Delete Price List
            </DialogTitle>
            <Divider />
            <DialogContent sx={{ pt: 2 }}>
              <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Are you sure you want to delete <strong>{deleteDialog.priceListName}</strong>?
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
                onClick={handleDeletePriceList}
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
      </LocalizationProvider>
    </ThemeProvider>
  );
}