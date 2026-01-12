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
  Divider,
  Chip,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Add,
  Edit,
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

export default function RoleMaster() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentRole, setCurrentRole] = useState({ id: null, role_name: '', is_active: 1 });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);

  // Fetch all roles
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/role/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setRoles(data);
        } else if (data.roles && Array.isArray(data.roles)) {
          setRoles(data.roles);
        } else if (data.data && Array.isArray(data.data)) {
          setRoles(data.data);
        } else {
          setRoles([]);
        }
      } else {
        setRoles([]);
        showSnackbar('Failed to fetch roles', 'error');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      setRoles([]);
      showSnackbar('Error loading roles', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddRole = () => {
    setCurrentRole({ id: null, role_name: '', is_active: 1 });
    setEditMode(false);
    setOpenDrawer(true);
  };

  const handleEditRole = async (role) => {
    try {
      const token = localStorage.getItem('token');
      const roleId = role.role_id || role.id;
      const response = await fetch(`${API_BASE_URL}/api/role/list_by_id/${roleId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrentRole({ 
          id: roleId, 
          role_name: data.role_name || data.role?.role_name || role.role_name,
          is_active: data.is_active !== undefined ? data.is_active : (data.role?.is_active !== undefined ? data.role.is_active : role.is_active)
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch role details', 'error');
      }
    } catch (error) {
      console.error('Error fetching role:', error);
      showSnackbar('Error loading role details', 'error');
    }
  };

  const handleSubmit = async () => {
    if (!currentRole.role_name.trim()) {
      showSnackbar('Role name is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/role/update/${currentRole.id}`
        : `${API_BASE_URL}/api/role/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          role_name: currentRole.role_name,
          is_active: currentRole.is_active
        }),
      });

      if (response.ok) {
        showSnackbar(
          editMode ? 'Role updated successfully' : 'Role added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchRoles();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting role:', error);
      showSnackbar('Error saving role', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRoles = Array.isArray(roles) 
    ? roles.filter((role) => role.role_name?.toLowerCase().includes(searchQuery.toLowerCase()))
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
            Role Master
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2
          }}>
            <TextField
              placeholder="Search roles..."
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
              onClick={handleAddRole}
              size="medium"
              sx={{
                textTransform: 'none',
                px: 2.5,
                py: 0.75,
                fontSize: '0.875rem',
              }}
            >
              Add Role
            </Button>
          </Box>
        </Box>

        {/* Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredRoles.length === 0 ? (
          <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
            <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {searchQuery ? 'No roles found matching your search' : 'No roles available. Click "Add Role" to create one.'}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Role Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRoles.map((role, index) => (
                  <TableRow 
                    key={role.role_id || role.id}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{role.role_name}</TableCell>
                    <TableCell>
                      <Chip 
                        label={role.is_active === 1 ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          bgcolor: role.is_active === 1 ? '#e8f5e9' : '#ffebee',
                          color: role.is_active === 1 ? '#2e7d32' : '#c62828',
                          fontWeight: 500,
                          fontSize: { xs: '0.7rem', sm: '0.75rem' },
                          height: { xs: '20px', sm: '24px' }
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Edit fontSize="small" />}
                        onClick={() => handleEditRole(role)}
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
                {editMode ? 'Edit Role' : 'Add New Role'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Drawer Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 } }}>
              <TextField
                autoFocus
                label="Role Name"
                fullWidth
                value={currentRole.role_name}
                onChange={(e) => setCurrentRole({ ...currentRole, role_name: e.target.value })}
                placeholder="Enter role name"
                size="small"
                sx={{
                  mb: 3,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />
              
              <FormControlLabel
                control={
                  <Checkbox
                    checked={currentRole.is_active === 1}
                    onChange={(e) => setCurrentRole({ ...currentRole, is_active: e.target.checked ? 1 : 0 })}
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