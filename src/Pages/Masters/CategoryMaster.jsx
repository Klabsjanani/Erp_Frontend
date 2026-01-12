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
  Refresh,
} from '@mui/icons-material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { API_BASE_URL } from '../../api';
import { customAlphabet } from 'nanoid';

// Generate random 5-character alphanumeric code
const generateCode = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 5);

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

export default function CategoryMaster() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentCategory, setCurrentCategory] = useState({ 
    id: null, 
    category_name: '', 
    category_sh_name: '',
    category_code: generateCode()
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, categoryId: null, categoryName: '' });

  // Fetch all categories
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/category/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setCategories(data);
        } else if (data.categories && Array.isArray(data.categories)) {
          setCategories(data.categories);
        } else if (data.data && Array.isArray(data.data)) {
          setCategories(data.data);
        } else {
          setCategories([]);
        }
      } else {
        setCategories([]);
        showSnackbar('Failed to fetch categories', 'error');
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
      showSnackbar('Error loading categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddCategory = () => {
    setCurrentCategory({ id: null, category_name: '', category_sh_name: '', category_code: generateCode() });
    setEditMode(false);
    setOpenDrawer(true);
  };

  const handleEditCategory = async (category) => {
    try {
      const token = localStorage.getItem('token');
      const categoryId = category.cat_id;
      const response = await fetch(`${API_BASE_URL}/api/category/list_by_id/${categoryId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrentCategory({ 
          id: categoryId, 
          category_name: data.category_name || category.category_name,
          category_sh_name: data.category_sh_name || category.category_sh_name,
          category_code: data.category_code || category.category_code || generateCode()
        });
        setEditMode(true);
        setOpenDrawer(true);
      } else {
        showSnackbar('Failed to fetch category details', 'error');
      }
    } catch (error) {
      console.error('Error fetching category:', error);
      showSnackbar('Error loading category details', 'error');
    }
  };

  const handleDeleteClick = (category) => {
    const categoryId = category.cat_id;
    setDeleteDialog({ open: true, categoryId: categoryId, categoryName: category.category_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, categoryId: null, categoryName: '' });
  };

  const handleDeleteCategory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/category/delete/${deleteDialog.categoryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Category deleted successfully', 'success');
        fetchCategories();
      } else {
        showSnackbar('Failed to delete category', 'error');
      }
    } catch (error) {
      console.error('Error deleting category:', error);
      showSnackbar('Error deleting category', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentCategory.category_name.trim()) {
      showSnackbar('Category name is required', 'error');
      return;
    }
    if (!currentCategory.category_sh_name.trim()) {
      showSnackbar('Category short name is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/category/update/${currentCategory.id}`
        : `${API_BASE_URL}/api/category/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
body: JSON.stringify({ 
  category_name: currentCategory.category_name,
  category_sh_name: currentCategory.category_sh_name,
  category_code: currentCategory.category_code
}),
      });

      if (response.ok) {
        showSnackbar(
          editMode ? 'Category updated successfully' : 'Category added successfully',
          'success'
        );
        setOpenDrawer(false);
        fetchCategories();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting category:', error);
      showSnackbar('Error saving category', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCategories = Array.isArray(categories) 
    ? categories.filter((category) => 
        category.category_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.category_sh_name?.toLowerCase().includes(searchQuery.toLowerCase())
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
            Category Master
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between', 
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 2
          }}>
            <TextField
              placeholder="Search categories..."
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
              onClick={handleAddCategory}
              size="medium"
              sx={{
                textTransform: 'none',
                px: 2.5,
                py: 0.75,
                fontSize: '0.875rem',
              }}
            >
              Add Category
            </Button>
          </Box>
        </Box>

        {/* Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredCategories.length === 0 ? (
          <Paper sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center', borderRadius: '12px' }}>
            <Typography color="text.secondary" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              {searchQuery ? 'No categories found matching your search' : 'No categories available. Click "Add Category" to create one.'}
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Category Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Short Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredCategories.map((category, index) => (
                  <TableRow 
                    key={category.cat_id}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{category.category_name}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{category.category_sh_name}</TableCell>
                    <TableCell>
                      <Chip 
                        label={category.is_active === 1 ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          bgcolor: category.is_active === 1 ? '#e8f5e9' : '#ffebee',
                          color: category.is_active === 1 ? '#2e7d32' : '#c62828',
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
                          onClick={() => handleEditCategory(category)}
                          disabled={category.is_active !== 1}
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
                          onClick={() => handleDeleteClick(category)}
                          disabled={category.is_active !== 1}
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
                {editMode ? 'Edit Category' : 'Add New Category'}
              </Typography>
              <IconButton onClick={() => setOpenDrawer(false)} size="small">
                <Close />
              </IconButton>
            </Box>

            {/* Drawer Content */}
            <Box sx={{ flex: 1, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <TextField
                autoFocus
                label="Category Name"
                fullWidth
                value={currentCategory.category_name}
                onChange={(e) => setCurrentCategory({ ...currentCategory, category_name: e.target.value })}
                placeholder="Enter category name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />
              <TextField
                label="Category Short Name"
                fullWidth
                value={currentCategory.category_sh_name}
                onChange={(e) => setCurrentCategory({ ...currentCategory, category_sh_name: e.target.value })}
                placeholder="Enter short name"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                  }
                }}
              />
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                <TextField
                  label="Category Code"
                  fullWidth
                  value={currentCategory.category_code}
                  placeholder="Auto-generated code"
                  size="small"
                  InputProps={{
                    readOnly: true,
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                      bgcolor: '#f5f5f5'
                    }
                  }}
                />
                <IconButton
                  onClick={() => setCurrentCategory({ ...currentCategory, category_code: generateCode() })}
                  sx={{
                    mt: 0.5,
                    bgcolor: '#e3f2fd',
                    '&:hover': {
                      bgcolor: '#bbdefb',
                    }
                  }}
                  size="small"
                >
                  <Refresh />
                </IconButton>
              </Box>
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
            Delete Category
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
              Are you sure you want to delete <strong>{deleteDialog.categoryName}</strong>?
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
              onClick={handleDeleteCategory} 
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