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

export default function BrandMaster() {
  const [brands, setBrands] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentBrand, setCurrentBrand] = useState({ 
    id: null, 
    brand_name: '', 
    brand_sh_name: '',
    sub_cat_id: '',
    company_name: ''
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, brandId: null, brandName: '' });

  // Fetch all subcategories
  const fetchSubcategories = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/subcategory/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setSubcategories(data);
        } else if (data.subcategories && Array.isArray(data.subcategories)) {
          setSubcategories(data.subcategories);
        } else if (data.data && Array.isArray(data.data)) {
          setSubcategories(data.data);
        } else {
          setSubcategories([]);
        }
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
      setSubcategories([]);
    }
  };

  // Fetch all brands
  const fetchBrands = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/brand/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setBrands(data);
        } else if (data.brands && Array.isArray(data.brands)) {
          setBrands(data.brands);
        } else if (data.data && Array.isArray(data.data)) {
          setBrands(data.data);
        } else {
          setBrands([]);
        }
      } else {
        setBrands([]);
        showSnackbar('Failed to fetch brands', 'error');
      }
    } catch (error) {
      console.error('Error fetching brands:', error);
      setBrands([]);
      showSnackbar('Error loading brands', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubcategories();
    fetchBrands();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddBrand = () => {
    setCurrentBrand({ id: null, brand_name: '', brand_sh_name: '', sub_cat_id: '', company_name: '' });
    setEditMode(false);
    setOpenDrawer(true);
  };

  const handleEditBrand = async (brand) => {
    try {
      const token = localStorage.getItem('token');
      const brandId = brand.brand_id || brand.id;
      const response = await fetch(`${API_BASE_URL}/api/brand/list_by_id/${brandId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrentBrand({ 
          id: brandId, 
          brand_name: data.brand_name || brand.brand_name,
          brand_sh_name: data.brand_sh_name || brand.brand_sh_name,
          sub_cat_id: data.sub_cat_id || brand.sub_cat_id,
          company_name: data.company_name || brand.company_name || ''
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch brand details', 'error');
      }
    } catch (error) {
      console.error('Error fetching brand:', error);
      showSnackbar('Error loading brand details', 'error');
    }
  };

  const handleDeleteClick = (brand) => {
    const brandId = brand.brand_id || brand.id;
    setDeleteDialog({ open: true, brandId: brandId, brandName: brand.brand_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, brandId: null, brandName: '' });
  };

  const handleDeleteBrand = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/brand/delete/${deleteDialog.brandId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Brand deleted successfully', 'success');
        fetchBrands();
      } else {
        showSnackbar('Failed to delete brand', 'error');
      }
    } catch (error) {
      console.error('Error deleting brand:', error);
      showSnackbar('Error deleting brand', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentBrand.brand_name.trim()) {
      showSnackbar('Brand name is required', 'error');
      return;
    }
    if (!currentBrand.brand_sh_name.trim()) {
      showSnackbar('Brand short name is required', 'error');
      return;
    }
    if (!currentBrand.sub_cat_id) {
      showSnackbar('Subcategory is required', 'error');
      return;
    }
    if (!currentBrand.company_name.trim()) {
      showSnackbar('Company name is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/brand/update/${currentBrand.id}`
        : `${API_BASE_URL}/api/brand/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          brand_name: currentBrand.brand_name,
          brand_sh_name: currentBrand.brand_sh_name,
          sub_cat_id: currentBrand.sub_cat_id,
          company_name: currentBrand.company_name
        }),
      });

      if (response.ok) {
        showSnackbar(
          editMode ? 'Brand updated successfully' : 'Brand added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchBrands();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting brand:', error);
      showSnackbar('Error saving brand', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getSubcategoryName = (subCatId) => {
    const subcat = subcategories.find(s => (s.sub_cat_id || s.id) === subCatId);
    return subcat ? subcat.sub_category_name : 'N/A';
  };

  const filteredBrands = Array.isArray(brands) 
    ? brands.filter((brand) => 
        brand.brand_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        brand.brand_sh_name?.toLowerCase().includes(searchQuery.toLowerCase())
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
            Brand Master
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2
          }}>
            <TextField
              placeholder="Search brands..."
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
              onClick={handleAddBrand}
              size="medium"
              sx={{
                textTransform: 'none',
                px: 2.5,
                py: 0.75,
                fontSize: '0.875rem',
              }}
            >
              Add Brand
            </Button>
          </Box>
        </Box>

        {/* Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredBrands.length === 0 ? (
          <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
            <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {searchQuery ? 'No brands found matching your search' : 'No brands available. Click "Add Brand" to create one.'}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Brand Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Short Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Subcategory</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Company Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBrands.map((brand, index) => (
                  <TableRow 
                    key={brand.brand_id || brand.id}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{brand.brand_name}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{brand.brand_sh_name}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      {brand.sub_category_name || getSubcategoryName(brand.sub_cat_id)}
                    </TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      {brand.company_name || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={brand.is_active === 1 ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          bgcolor: brand.is_active === 1 ? '#e8f5e9' : '#ffebee',
                          color: brand.is_active === 1 ? '#2e7d32' : '#c62828',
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
                          onClick={() => handleEditBrand(brand)}
                          disabled={brand.is_active !== 1}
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
                          onClick={() => handleDeleteClick(brand)}
                          disabled={brand.is_active !== 1}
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
                {editMode ? 'Edit Brand' : 'Add New Brand'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Drawer Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Subcategory *</InputLabel>
                <Select
                  value={currentBrand.sub_cat_id}
                  onChange={(e) => setCurrentBrand({ ...currentBrand, sub_cat_id: e.target.value })}
                  label="Subcategory *"
                  sx={{
                    borderRadius: '8px',
                  }}
                >
                  {subcategories.map((subcat) => (
                    <MenuItem 
                      key={subcat.sub_cat_id || subcat.id} 
                      value={subcat.sub_cat_id || subcat.id}
                    >
                      {subcat.sub_category_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                autoFocus
                label="Brand Name *"
                fullWidth
                value={currentBrand.brand_name}
                onChange={(e) => setCurrentBrand({ ...currentBrand, brand_name: e.target.value })}
                placeholder="Enter brand name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />

              <TextField
                label="Brand Short Name *"
                fullWidth
                value={currentBrand.brand_sh_name}
                onChange={(e) => setCurrentBrand({ ...currentBrand, brand_sh_name: e.target.value })}
                placeholder="Enter short name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />

              <TextField
                label="Company Name *"
                fullWidth
                value={currentBrand.company_name}
                onChange={(e) => setCurrentBrand({ ...currentBrand, company_name: e.target.value })}
                placeholder="Enter company name"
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
            Delete Brand
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.brandName}</strong>?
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
              onClick={handleDeleteBrand} 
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