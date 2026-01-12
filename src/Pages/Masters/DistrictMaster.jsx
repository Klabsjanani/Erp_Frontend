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
  MenuItem,
  Select,
  FormControl,
  InputLabel,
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

export default function DistrictMaster() {
  const [districts, setDistricts] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentDistrict, setCurrentDistrict] = useState({ 
    id: null, 
    district_name: '', 
    state_id: '' 
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, districtId: null, districtName: '' });

  // Fetch all states
  const fetchStates = async () => {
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
      }
    } catch (error) {
      console.error('Error fetching states:', error);
      setStates([]);
    }
  };

  // Fetch all districts
  const fetchDistricts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/district/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setDistricts(data);
        } else if (data.districts && Array.isArray(data.districts)) {
          setDistricts(data.districts);
        } else if (data.data && Array.isArray(data.data)) {
          setDistricts(data.data);
        } else {
          setDistricts([]);
        }
      } else {
        setDistricts([]);
        showSnackbar('Failed to fetch districts', 'error');
      }
    } catch (error) {
      console.error('Error fetching districts:', error);
      setDistricts([]);
      showSnackbar('Error loading districts', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStates();
    fetchDistricts();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddDistrict = () => {
    setCurrentDistrict({ id: null, district_name: '', state_id: '' });
    setEditMode(false);
    setOpenDrawer(true);
  };

  const handleEditDistrict = async (district) => {
    try {
      const token = localStorage.getItem('token');
      const districtId = district.district_id || district.id;
      const response = await fetch(`${API_BASE_URL}/api/district/list_by_id/${districtId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrentDistrict({ 
          id: districtId, 
          district_name: data.district_name || district.district_name,
          state_id: data.state_id || district.state_id
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch district details', 'error');
      }
    } catch (error) {
      console.error('Error fetching district:', error);
      showSnackbar('Error loading district details', 'error');
    }
  };

  const handleDeleteClick = (district) => {
    const districtId = district.district_id || district.id;
    setDeleteDialog({ open: true, districtId: districtId, districtName: district.district_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, districtId: null, districtName: '' });
  };

  const handleDeleteDistrict = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/district/delete/${deleteDialog.districtId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('District deleted successfully', 'success');
        fetchDistricts();
      } else {
        showSnackbar('Failed to delete district', 'error');
      }
    } catch (error) {
      console.error('Error deleting district:', error);
      showSnackbar('Error deleting district', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentDistrict.district_name.trim()) {
      showSnackbar('District name is required', 'error');
      return;
    }
    if (!currentDistrict.state_id) {
      showSnackbar('State is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/district/update/${currentDistrict.id}`
        : `${API_BASE_URL}/api/district/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          district_name: currentDistrict.district_name,
          state_id: parseInt(currentDistrict.state_id)
        }),
      });

      if (response.ok) {
        showSnackbar(
          editMode ? 'District updated successfully' : 'District added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchDistricts();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting district:', error);
      showSnackbar('Error saving district', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Get state name by ID
  const getStateName = (stateId) => {
    const state = states.find(s => (s.state_id || s.id) === stateId);
    return state ? state.state_name : 'N/A';
  };

  const filteredDistricts = Array.isArray(districts) 
    ? districts.filter((district) => 
        district.district_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        getStateName(district.state_id)?.toLowerCase().includes(searchQuery.toLowerCase())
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
            District Master
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2
          }}>
            <TextField
              placeholder="Search districts..."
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
              onClick={handleAddDistrict}
              size="medium"
              sx={{
                textTransform: 'none',
                px: 2.5,
                py: 0.75,
                fontSize: '0.875rem',
              }}
            >
              Add District
            </Button>
          </Box>
        </Box>

        {/* Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredDistricts.length === 0 ? (
          <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
            <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {searchQuery ? 'No districts found matching your search' : 'No districts available. Click "Add District" to create one.'}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>District Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>State</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDistricts.map((district, index) => (
                  <TableRow 
                    key={district.district_id || district.id}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{district.district_name}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{getStateName(district.state_id)}</TableCell>
                    <TableCell>
                      <Chip 
                        label={district.is_active === 1 ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          bgcolor: district.is_active === 1 ? '#e8f5e9' : '#ffebee',
                          color: district.is_active === 1 ? '#2e7d32' : '#c62828',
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
      onClick={() => handleEditDistrict(district)}
      disabled={district.is_active !== 1}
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
      onClick={() => handleDeleteClick(district)}
      disabled={district.is_active !== 1}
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
                {editMode ? 'Edit District' : 'Add New District'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Drawer Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                autoFocus
                label="District Name"
                fullWidth
                value={currentDistrict.district_name}
                onChange={(e) => setCurrentDistrict({ ...currentDistrict, district_name: e.target.value })}
                placeholder="Enter district name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />
              
              <FormControl fullWidth size="small">
                <InputLabel>State</InputLabel>
                <Select
                  value={currentDistrict.state_id}
                  onChange={(e) => setCurrentDistrict({ ...currentDistrict, state_id: e.target.value })}
                  label="State"
                  sx={{
                    borderRadius: '8px',
                  }}
                >
                  <MenuItem value="">
                    <em>Select State</em>
                  </MenuItem>
                  {states.map((state) => (
                    <MenuItem key={state.state_id || state.id} value={state.state_id || state.id}>
                      {state.state_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
            Delete District
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.districtName}</strong>?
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
              onClick={handleDeleteDistrict} 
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