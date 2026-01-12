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

export default function AreaMaster() {
  const [areas, setAreas] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentArea, setCurrentArea] = useState({ 
    id: null, 
    area_name: '', 
    area_sh_name: '',
    pincode: '',
    stdcode: '',
    district_id: '',
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, areaId: null, areaName: '' });

  // Fetch all districts
  const fetchDistricts = async () => {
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
      }
    } catch (error) {
      console.error('Error fetching districts:', error);
      setDistricts([]);
    }
  };

  // Fetch all areas or by district
  const fetchAreas = async (districtId = '') => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = districtId 
        ? `${API_BASE_URL}/api/area/list?district_id=${districtId}`
        : `${API_BASE_URL}/api/area/list`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setAreas(data);
        } else if (data.areas && Array.isArray(data.areas)) {
          setAreas(data.areas);
        } else if (data.data && Array.isArray(data.data)) {
          setAreas(data.data);
        } else {
          setAreas([]);
        }
      } else {
        setAreas([]);
        showSnackbar('Failed to fetch areas', 'error');
      }
    } catch (error) {
      console.error('Error fetching areas:', error);
      setAreas([]);
      showSnackbar('Error loading areas', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistricts();
    fetchAreas();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleDistrictFilter = (districtId) => {
    setSelectedDistrict(districtId);
    fetchAreas(districtId);
  };

  const handleAddArea = () => {
    setCurrentArea({ 
      id: null, 
      area_name: '', 
      area_sh_name: '',
      pincode: '',
      stdcode: '',
      district_id: '',
    });
    setEditMode(false);
    setOpenDrawer(true);
  };

  const handleEditArea = async (area) => {
    try {
      const token = localStorage.getItem('token');
      const areaId = area.area_id || area.id;
      const response = await fetch(`${API_BASE_URL}/api/area/list_by_id/${areaId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrentArea({ 
          id: areaId, 
          area_name: data.area_name || area.area_name,
          area_sh_name: data.area_sh_name || area.area_sh_name,
          pincode: data.pincode || area.pincode || '',
          stdcode: data.stdcode || area.stdcode || '',
          district_id: data.district_id || area.district_id,
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch area details', 'error');
      }
    } catch (error) {
      console.error('Error fetching area:', error);
      showSnackbar('Error loading area details', 'error');
    }
  };

  const handleDeleteClick = (area) => {
    const areaId = area.area_id || area.id;
    setDeleteDialog({ open: true, areaId: areaId, areaName: area.area_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, areaId: null, areaName: '' });
  };

  const handleDeleteArea = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/area/delete/${deleteDialog.areaId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Area deleted successfully', 'success');
        fetchAreas(selectedDistrict);
      } else {
        showSnackbar('Failed to delete area', 'error');
      }
    } catch (error) {
      console.error('Error deleting area:', error);
      showSnackbar('Error deleting area', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentArea.area_name.trim()) {
      showSnackbar('Area name is required', 'error');
      return;
    }
    if (!currentArea.area_sh_name.trim()) {
      showSnackbar('Area short name is required', 'error');
      return;
    }
    if (!currentArea.district_id) {
      showSnackbar('District is required', 'error');
      return;
    }
    if (!currentArea.pincode.trim()) {
      showSnackbar('Pincode is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/area/update/${currentArea.id}`
        : `${API_BASE_URL}/api/area/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          area_name: currentArea.area_name,
          area_sh_name: currentArea.area_sh_name,
          pincode: currentArea.pincode,
          stdcode: currentArea.stdcode,
          district_id: currentArea.district_id,
          is_active: 1
        }),
      });

      if (response.ok) {
        showSnackbar(
          editMode ? 'Area updated successfully' : 'Area added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchAreas(selectedDistrict);
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting area:', error);
      showSnackbar('Error saving area', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getDistrictName = (districtId) => {
    const district = districts.find(d => (d.district_id || d.id) === districtId);
    return district ? district.district_name : 'N/A';
  };

  const filteredAreas = Array.isArray(areas) 
    ? areas.filter((area) => 
        area.area_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        area.area_sh_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        area.pincode?.toLowerCase().includes(searchQuery.toLowerCase())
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
            Area Master
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2,
            mb: 2
          }}>
            <Box sx={{ 
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
              flex: 1
            }}>
              <TextField
                placeholder="Search areas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                size="small"
                sx={{ 
                  width: { xs: '100%', sm: 250 },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />
              <FormControl 
                size="small" 
                sx={{ 
                  width: { xs: '100%', sm: 200 },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              >
               
              </FormControl>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAddArea}
              size="medium"
              sx={{
                textTransform: 'none',
                px: 2.5,
                py: 0.75,
                fontSize: '0.875rem',
              }}
            >
              Add Area
            </Button>
          </Box>
        </Box>

        {/* Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredAreas.length === 0 ? (
          <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
            <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {searchQuery ? 'No areas found matching your search' : 'No areas available. Click "Add Area" to create one.'}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Area Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Short Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>District</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Pincode</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>STD Code</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAreas.map((area, index) => (
                  <TableRow 
                    key={area.area_id || area.id}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{area.area_name}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{area.area_sh_name}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{getDistrictName(area.district_id)}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{area.pincode || 'N/A'}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{area.stdcode || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip 
                        label={area.is_active === 1 ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          bgcolor: area.is_active === 1 ? '#e8f5e9' : '#ffebee',
                          color: area.is_active === 1 ? '#2e7d32' : '#c62828',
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
                          onClick={() => handleEditArea(area)}
                          disabled={area.is_active !== 1}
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
                          onClick={() => handleDeleteClick(area)}
                          disabled={area.is_active !== 1}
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
                {editMode ? 'Edit Area' : 'Add New Area'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Drawer Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>District *</InputLabel>
                <Select
                  value={currentArea.district_id}
                  onChange={(e) => setCurrentArea({ ...currentArea, district_id: e.target.value })}
                  label="District *"
                  sx={{
                    borderRadius: '8px',
                  }}
                >
                  {districts.map((district) => (
                    <MenuItem 
                      key={district.district_id || district.id} 
                      value={district.district_id || district.id}
                    >
                      {district.district_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                autoFocus
                label="Area Name *"
                fullWidth
                value={currentArea.area_name}
                onChange={(e) => setCurrentArea({ ...currentArea, area_name: e.target.value })}
                placeholder="Enter area name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />

              <TextField
                label="Area Short Name *"
                fullWidth
                value={currentArea.area_sh_name}
                onChange={(e) => setCurrentArea({ ...currentArea, area_sh_name: e.target.value })}
                placeholder="Enter short name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />

              <TextField
                label="Pincode *"
                fullWidth
                value={currentArea.pincode}
                onChange={(e) => setCurrentArea({ ...currentArea, pincode: e.target.value })}
                placeholder="Enter pincode"
                size="small"
                inputProps={{ maxLength: 6 }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />

              <TextField
                label="STD Code"
                fullWidth
                value={currentArea.stdcode}
                onChange={(e) => setCurrentArea({ ...currentArea, stdcode: e.target.value })}
                placeholder="Enter STD code"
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
            Delete Area
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.areaName}</strong>?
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
              onClick={handleDeleteArea} 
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