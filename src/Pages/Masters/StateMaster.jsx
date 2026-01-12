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

export default function StateMaster() {
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentState, setCurrentState] = useState({ 
    id: null, 
    state_name: '', 
    state_shname: '', 
    country: '' 
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, stateId: null, stateName: '' });

  // Fetch all states
  const fetchStates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/state/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setStates(data);
        } else if (data.states && Array.isArray(data.states)) {
          setStates(data.states);
        } else if (data.data && Array.isArray(data.data)) {
          setStates(data.data);
        } else {
          setStates([]);
        }
      } else {
        setStates([]);
        showSnackbar('Failed to fetch states', 'error');
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      setStates([]);
      showSnackbar('Error loading states', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStates();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddState = () => {
    setCurrentState({ id: null, state_name: '', state_shname: '', country: '' });
    setEditMode(false);
    setOpenDrawer(true);
  };

  const handleEditState = async (state) => {
    try {
      const token = localStorage.getItem('token');
      const stateId = state.state_id || state.id;
      const response = await fetch(`${API_BASE_URL}/api/state/list_by_id/${stateId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrentState({ 
          id: stateId, 
          state_name: data.state_name || state.state_name,
          state_shname: data.state_shname || state.state_shname,
          country: data.country || state.country
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch state details', 'error');
      }
    } catch (error) {
      console.error('Error fetching state:', error);
      showSnackbar('Error loading state details', 'error');
    }
  };

  const handleDeleteClick = (state) => {
    const stateId = state.state_id || state.id;
    setDeleteDialog({ open: true, stateId: stateId, stateName: state.state_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, stateId: null, stateName: '' });
  };

  const handleDeleteState = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/state/delete/${deleteDialog.stateId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('State deleted successfully', 'success');
        fetchStates();
      } else {
        showSnackbar('Failed to delete state', 'error');
      }
    } catch (error) {
      console.error('Error deleting state:', error);
      showSnackbar('Error deleting state', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentState.state_name.trim()) {
      showSnackbar('State name is required', 'error');
      return;
    }
    if (!currentState.state_shname.trim()) {
      showSnackbar('State short name is required', 'error');
      return;
    }
    if (!currentState.country.trim()) {
      showSnackbar('Country is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/state/update/${currentState.id}`
        : `${API_BASE_URL}/api/state/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          state_name: currentState.state_name,
          state_shname: currentState.state_shname,
          country: currentState.country
        }),
      });

      if (response.ok) {
        showSnackbar(
          editMode ? 'State updated successfully' : 'State added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchStates();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting state:', error);
      showSnackbar('Error saving state', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredStates = Array.isArray(states) 
    ? states.filter((state) => 
        state.state_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        state.state_shname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        state.country?.toLowerCase().includes(searchQuery.toLowerCase())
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
  State Master
</Typography>

          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2
          }}>
            <TextField
              placeholder="Search states..."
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
              onClick={handleAddState}
              size="medium"
              sx={{
                textTransform: 'none',
                px: 2.5,
                py: 0.75,
                fontSize: '0.875rem',
              }}
            >
              Add State
            </Button>
          </Box>
        </Box>

        {/* Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredStates.length === 0 ? (
          <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
            <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {searchQuery ? 'No states found matching your search' : 'No states available. Click "Add State" to create one.'}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>State Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Short Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Country</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredStates.map((state, index) => (
                  <TableRow 
                    key={state.state_id || state.id}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{state.state_name}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{state.state_shname}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{state.country}</TableCell>
                    <TableCell>
                      <Chip 
                        label={state.is_active === 1 ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          bgcolor: state.is_active === 1 ? '#e8f5e9' : '#ffebee',
                          color: state.is_active === 1 ? '#2e7d32' : '#c62828',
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
      onClick={() => handleEditState(state)}
      disabled={state.is_active !== 1}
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
      onClick={() => handleDeleteClick(state)}
      disabled={state.is_active !== 1}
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
                {editMode ? 'Edit State' : 'Add New State'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Drawer Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                autoFocus
                label="State Name"
                fullWidth
                value={currentState.state_name}
                onChange={(e) => setCurrentState({ ...currentState, state_name: e.target.value })}
                placeholder="Enter state name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />
              <TextField
                label="State Short Name"
                fullWidth
                value={currentState.state_shname}
                onChange={(e) => setCurrentState({ ...currentState, state_shname: e.target.value })}
                placeholder="Enter short name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />
              <TextField
                label="Country"
                fullWidth
                value={currentState.country}
                onChange={(e) => setCurrentState({ ...currentState, country: e.target.value })}
                placeholder="Enter country"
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
            Delete State
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.stateName}</strong>?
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
              onClick={handleDeleteState} 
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