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

export default function UOMMaster() {
  const [uoms, setUoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentUOM, setCurrentUOM] = useState({ 
    id: null, 
    uom_name: '', 
    uom_desc: '' 
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, uomId: null, uomName: '' });

  // Fetch all UOMs
  const fetchUOMs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/uom/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setUoms(data);
        } else if (data.uoms && Array.isArray(data.uoms)) {
          setUoms(data.uoms);
        } else if (data.data && Array.isArray(data.data)) {
          setUoms(data.data);
        } else {
          setUoms([]);
        }
      } else {
        setUoms([]);
        showSnackbar('Failed to fetch UOMs', 'error');
      }
    } catch (error) {
      console.error('Error fetching UOMs:', error);
      setUoms([]);
      showSnackbar('Error loading UOMs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUOMs();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddUOM = () => {
    setCurrentUOM({ id: null, uom_name: '', uom_desc: '' });
    setEditMode(false);
    setOpenDrawer(true);
  };

  const handleEditUOM = async (uom) => {
    try {
      const token = localStorage.getItem('token');
      const uomId = uom.uom_id || uom.id;
      const response = await fetch(`${API_BASE_URL}/api/uom/list_by_id/${uomId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrentUOM({ 
          id: uomId, 
          uom_name: data.uom_name || uom.uom_name,
          uom_desc: data.uom_desc || uom.uom_desc
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch UOM details', 'error');
      }
    } catch (error) {
      console.error('Error fetching UOM:', error);
      showSnackbar('Error loading UOM details', 'error');
    }
  };

  const handleDeleteClick = (uom) => {
    const uomId = uom.uom_id || uom.id;
    setDeleteDialog({ open: true, uomId: uomId, uomName: uom.uom_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, uomId: null, uomName: '' });
  };

  const handleDeleteUOM = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/uom/delete/${deleteDialog.uomId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('UOM deleted successfully', 'success');
        fetchUOMs();
      } else {
        showSnackbar('Failed to delete UOM', 'error');
      }
    } catch (error) {
      console.error('Error deleting UOM:', error);
      showSnackbar('Error deleting UOM', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentUOM.uom_name.trim()) {
      showSnackbar('UOM name is required', 'error');
      return;
    }
    if (!currentUOM.uom_desc.trim()) {
      showSnackbar('UOM description is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/uom/update/${currentUOM.id}`
        : `${API_BASE_URL}/api/uom/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          uom_name: currentUOM.uom_name,
          uom_desc: currentUOM.uom_desc
        }),
      });

      if (response.ok) {
        showSnackbar(
          editMode ? 'UOM updated successfully' : 'UOM added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchUOMs();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting UOM:', error);
      showSnackbar('Error saving UOM', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUOMs = Array.isArray(uoms) 
    ? uoms.filter((uom) => 
        uom.uom_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        uom.uom_desc?.toLowerCase().includes(searchQuery.toLowerCase())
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
            Unit of Measurement Master
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2
          }}>
            <TextField
              placeholder="Search UOMs..."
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
              onClick={handleAddUOM}
              size="medium"
              sx={{
                textTransform: 'none',
                px: 2.5,
                py: 0.75,
                fontSize: '0.875rem',
              }}
            >
              Add UOM
            </Button>
          </Box>
        </Box>

        {/* Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredUOMs.length === 0 ? (
          <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
            <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {searchQuery ? 'No UOMs found matching your search' : 'No UOMs available. Click "Add UOM" to create one.'}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>UOM Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUOMs.map((uom, index) => (
                  <TableRow 
                    key={uom.uom_id || uom.id}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{uom.uom_name}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{uom.uom_desc}</TableCell>
                    <TableCell>
                      <Chip 
                        label={uom.is_active === 1 ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          bgcolor: uom.is_active === 1 ? '#e8f5e9' : '#ffebee',
                          color: uom.is_active === 1 ? '#2e7d32' : '#c62828',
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
                          onClick={() => handleEditUOM(uom)}
                          disabled={uom.is_active !== 1}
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
                          onClick={() => handleDeleteClick(uom)}
                          disabled={uom.is_active !== 1}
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
      width: { xs: '100%', sm: 400 },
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
                {editMode ? 'Edit UOM' : 'Add New UOM'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Drawer Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                autoFocus
                label="UOM Name"
                fullWidth
                value={currentUOM.uom_name}
                onChange={(e) => setCurrentUOM({ ...currentUOM, uom_name: e.target.value })}
                placeholder="Enter UOM name (e.g., kg, pcs, box)"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />
              <TextField
                label="UOM Description"
                fullWidth
                value={currentUOM.uom_desc}
                onChange={(e) => setCurrentUOM({ ...currentUOM, uom_desc: e.target.value })}
                placeholder="Enter description (e.g., Kilogram, Piece, Box)"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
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
            Delete UOM
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.uomName}</strong>?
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
              onClick={handleDeleteUOM} 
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