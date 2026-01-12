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
  FormControlLabel,
  Checkbox,
  Grid,
  Avatar,
  Card,
  CardContent,
  IconButton,
} from '@mui/material';
import {
  Edit,
  Delete,
  CloudUpload,
  Image as ImageIcon,
  Cancel,
  Save,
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

export default function ProductMaster() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
const [currentProduct, setCurrentProduct] = useState({
  id: null,
  product_code: '',
  code: '',
    product_name: '',
    product_lang_name: '',
    product_sh_name: '',
    product_prn_name: '',
    product_description: '',
    image_url: '',
    is_active: 1,
    category_id: '',
    sub_category_id: '',
    brand_id: '',
    hsn_code: '',
    uom_id: '',
    product_type: '',
    is_batch: 0,
    serial_item: 0,
    location_id: 0,
    mrp_price: 0,
    retail_price: 0,
    purchase_price: 0,
    profit_margin: 0,
    tax_rate: 0,
    is_discount_allowed: 1,
    discount_percentage: 0,
    shelf_life_days: 0,
    expiry_alert_days: 0,
    lead_time_days: 0,
    reorder_point: 0,
    reorder_qty: 0,
    maximum_allowed_stock: 0,
    purchase_ac: '',
    sale_ac: '',
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, productId: null, productName: '' });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
const [fetchingCode, setFetchingCode] = useState(false);
  const fetchProducts = async () => {
    setLoading(true);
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
        if (Array.isArray(data)) {
          setProducts(data);
        } else if (data.data && Array.isArray(data.data)) {
          setProducts(data.data);
        } else {
          setProducts([]);
        }
      } else {
        setProducts([]);
        showSnackbar('Failed to fetch products', 'error');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
      showSnackbar('Error loading products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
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
        const categoryData = data.data || data.categories || data || [];
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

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
        const subcatData = data.data || data.subcategories || data || [];
        setSubcategories(Array.isArray(subcatData) ? subcatData : []);
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    }
  };

  const fetchBrands = async () => {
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
        const brandData = data.data || data.brands || data || [];
        setBrands(Array.isArray(brandData) ? brandData : []);
      }
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };
const fetchProductCode = async (categoryId, subCategoryId) => {
  if (!categoryId || !subCategoryId) {
    return;
  }

  setFetchingCode(true);
  try {
    const token = localStorage.getItem('token');
    
    // Get category code
    const category = categories.find(c => c.cat_id === parseInt(categoryId));
    const subCategory = subcategories.find(sc => sc.sub_cat_id === parseInt(subCategoryId));
    
    if (!category || !subCategory) {
      showSnackbar('Category or subcategory not found', 'error');
      return;
    }

    if (!category.category_code || !subCategory.sub_category_code) {
      showSnackbar('Category or subcategory code is missing', 'error');
      return;
    }

    const code = `${category.category_code}-${subCategory.sub_category_code}`;
    
    const response = await fetch(`${API_BASE_URL}/api/product/get_serial_no`, {
      method: 'POST',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code: code }),
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.success && data.serial_number) {
        setCurrentProduct(prev => ({ 
          ...prev, 
          product_code: data.serial_number,
          code: code  // Store the code separately
        }));
      }
    } else {
      showSnackbar('Failed to generate product code', 'error');
    }
  } catch (error) {
    console.error('Error fetching product code:', error);
    showSnackbar('Error generating product code', 'error');
  } finally {
    setFetchingCode(false);
  }
};
  const fetchUoms = async () => {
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
        const uomData = data.data || data.uoms || data || [];
        setUoms(Array.isArray(uomData) ? uomData : []);
      }
    } catch (error) {
      console.error('Error fetching UOMs:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchSubcategories();
    fetchBrands();
    fetchUoms();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddProduct = () => {
    setCurrentProduct({
      id: null,
      product_code: '',
      product_name: '',
      product_lang_name: '',
      product_sh_name: '',
      product_prn_name: '',
      product_description: '',
      image_url: '',
      is_active: 1,
      category_id: '',
      sub_category_id: '',
      brand_id: '',
      hsn_code: '',
      uom_id: '',
      product_type: '',
      is_batch: 0,
      serial_item: 0,
      location_id: 0,
      mrp_price: 0,
      retail_price: 0,
      purchase_price: 0,
      profit_margin: 0,
      is_discount_allowed: 1,
      discount_percentage: 0,
      shelf_life_days: 0,
      expiry_alert_days: 0,
      lead_time_days: 0,
      reorder_point: 0,
      reorder_qty: 0,
      maximum_allowed_stock: 0,
      purchase_ac: '',
      sale_ac: '',
    });
    setImageFile(null);
    setImagePreview('');
    setEditMode(false);
    setShowForm(true);
  };

  const handleEditProduct = async (product) => {
    try {
      const token = localStorage.getItem('token');
      const productId = product.product_id || product.id;
      const response = await fetch(`${API_BASE_URL}/api/product/list_by_id/${productId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        const data = result.data || result;
        
        setCurrentProduct({ 
          id: productId,
          product_code: data.product_code || '',
          product_name: data.product_name || '',
          product_lang_name: data.product_lang_name || '',
          product_sh_name: data.product_sh_name || '',
          product_prn_name: data.product_prn_name || '',
          product_description: data.product_description || '',
          image_url: data.image_url || '',
          is_active: data.is_active || 1,
          category_id: data.category_id || '',
          sub_category_id: data.sub_category_id || '',
          brand_id: data.brand_id || '',
          hsn_code: data.hsn_code || '',
          uom_id: data.uom_id || '',
          product_type: data.product_type || '',
          is_batch: data.is_batch || 0,
          serial_item: data.serial_item || 0,
          location_id: data.location_id || 0,
          mrp_price: data.mrp_price || 0,
          retail_price: data.retail_price || 0,
          purchase_price: data.purchase_price || 0,
          profit_margin: data.profit_margin || 0,
          tax_rate: data.tax_rate || 0,
          is_discount_allowed: data.is_discount_allowed || 1,
          discount_percentage: data.discount_percentage || 0,
          shelf_life_days: data.shelf_life_days || 0,
          expiry_alert_days: data.expiry_alert_days || 0,
          lead_time_days: data.lead_time_days || 0,
          reorder_point: data.reorder_point || 0,
          reorder_qty: data.reorder_qty || 0,
          maximum_allowed_stock: data.maximum_allowed_stock || 0,
          purchase_ac: data.purchase_ac || '',
          sale_ac: data.sale_ac || '',
        });
        
        if (data.image_url) {
          setImagePreview(`${API_BASE_URL}/${data.image_url}`);
        } else {
          setImagePreview('');
        }
        
        setImageFile(null);
        setEditMode(true);
        setShowForm(true);
      } else {
        showSnackbar('Failed to fetch product details', 'error');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      showSnackbar('Error loading product details', 'error');
    }
  };

  const handleDeleteClick = (product) => {
    const productId = product.product_id || product.id;
    setDeleteDialog({ open: true, productId: productId, productName: product.product_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, productId: null, productName: '' });
  };

  const handleDeleteProduct = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/product/delete/${deleteDialog.productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Product deleted successfully', 'success');
        fetchProducts();
      } else {
        showSnackbar('Failed to delete product', 'error');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      showSnackbar('Error deleting product', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showSnackbar('Image size should be less than 5MB', 'error');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);

      setUploadingImage(true);
      try {
        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch(`${API_BASE_URL}/api/product_upload/product-image`, {
          method: 'POST',
          headers: {
            'Authorization': token,
          },
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setCurrentProduct({ ...currentProduct, image_url: data.path });
          showSnackbar('Image uploaded successfully', 'success');
        } else {
          showSnackbar('Failed to upload image', 'error');
          setImagePreview('');
        }
      } catch (error) {
        console.error('Error uploading image:', error);
        showSnackbar('Error uploading image', 'error');
        setImagePreview('');
      } finally {
        setUploadingImage(false);
      }
    }
  };

  const handleSubmit = async () => {
    if (!currentProduct.product_code.trim()) {
      showSnackbar('Product code is required', 'error');
      return;
    }
    if (!currentProduct.product_name.trim()) {
      showSnackbar('Product name is required', 'error');
      return;
    }
    if (!currentProduct.category_id) {
      showSnackbar('Category is required', 'error');
      return;
    }
    if (!currentProduct.sub_category_id) {
      showSnackbar('Subcategory is required', 'error');
      return;
    }
    if (!currentProduct.brand_id) {
      showSnackbar('Brand is required', 'error');
      return;
    }
    if (!currentProduct.uom_id) {
      showSnackbar('UOM is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/product/update/${currentProduct.id}`
        : `${API_BASE_URL}/api/product/add`;
      
      const method = editMode ? 'PUT' : 'POST';
const payload = {
  code: currentProduct.code,
  product_code: currentProduct.product_code,
  product_name: currentProduct.product_name,
  product_lang_name: currentProduct.product_lang_name,
  product_sh_name: currentProduct.product_sh_name,
  product_prn_name: currentProduct.product_prn_name,
  product_description: currentProduct.product_description,
  image_url: currentProduct.image_url,
  is_active: currentProduct.is_active,
  category_id: parseInt(currentProduct.category_id) || 0,
  sub_category_id: parseInt(currentProduct.sub_category_id) || 0,
  brand_id: parseInt(currentProduct.brand_id) || 0,
  hsn_code: currentProduct.hsn_code,
  uom_id: parseInt(currentProduct.uom_id) || 0,
  product_type: currentProduct.product_type,
  is_batch: currentProduct.is_batch,
  serial_item: currentProduct.serial_item,
  location_id: parseInt(currentProduct.location_id) || 0,
  mrp_price: parseFloat(currentProduct.mrp_price) || 0,
  retail_price: parseFloat(currentProduct.retail_price) || 0,
  purchase_price: parseFloat(currentProduct.purchase_price) || 0,
  profit_margin: parseFloat(currentProduct.profit_margin) || 0,
  tax_rate: parseFloat(currentProduct.tax_rate) || 0,
  is_discount_allowed: currentProduct.is_discount_allowed,
  discount_percentage: parseFloat(currentProduct.discount_percentage) || 0,
  shelf_life_days: parseInt(currentProduct.shelf_life_days) || 0,
  expiry_alert_days: parseInt(currentProduct.expiry_alert_days) || 0,
  lead_time_days: parseInt(currentProduct.lead_time_days) || 0,
  reorder_point: parseInt(currentProduct.reorder_point) || 0,
  reorder_qty: parseInt(currentProduct.reorder_qty) || 0,
  maximum_allowed_stock: parseInt(currentProduct.maximum_allowed_stock) || 0,
  purchase_ac: 0,
  sale_ac: 0,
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
          editMode ? 'Product updated successfully' : 'Product added successfully',
          'success'
        );
        setShowForm(false);
        fetchProducts();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting product:', error);
      showSnackbar('Error saving product', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setImageFile(null);
    setImagePreview('');
  };

  const filteredProducts = Array.isArray(products) 
    ? products.filter((product) => 
        product.product_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.product_code?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

const handleInputChange = (field, value) => {
  setCurrentProduct(prev => ({ ...prev, [field]: value }));
};
  return (
    <ThemeProvider theme={lightTheme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
        <Typography 
          variant="h5" 
          sx={{ 
            fontWeight: 600, 
            mb: 3, 
            color: '#1a1a1a',
          }}
        >
          Product Master
        </Typography>

        {!showForm ? (
          <>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              mb: 3,
              gap: 2
            }}>
              <TextField
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                size="small"
                sx={{ width: 300 }}
              />
              <Button
                variant="contained"
                onClick={handleAddProduct}
                sx={{ textTransform: 'none' }}
              >
                Add Product
              </Button>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : filteredProducts.length === 0 ? (
              <Paper sx={{ p: 6, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  {searchQuery ? 'No products found' : 'No products available'}
                </Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Image</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Code</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Brand</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>MRP</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredProducts.map((product, index) => (
                      <TableRow key={product.product_id || product.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Avatar 
                            src={product.image_url ? `${API_BASE_URL}/${product.image_url}` : ''}
                            variant="rounded"
                            sx={{ width: 40, height: 40 }}
                          >
                            <ImageIcon />
                          </Avatar>
                        </TableCell>
                        <TableCell>{product.product_code}</TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{product.product_name}</TableCell>
                        <TableCell>{product.category_name || '-'}</TableCell>
                        <TableCell>{product.brand_name || '-'}</TableCell>
                        <TableCell>₹{product.mrp_price || 0}</TableCell>
                        <TableCell>
                          <Chip 
                            label={product.is_active === 1 ? 'Active' : 'Inactive'}
                            size="small"
                            sx={{
                              bgcolor: product.is_active === 1 ? '#e8f5e9' : '#ffebee',
                              color: product.is_active === 1 ? '#2e7d32' : '#c62828',
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            startIcon={<Edit />}
                            onClick={() => handleEditProduct(product)}
                            disabled={product.is_active !== 1}
                            sx={{ mr: 1 }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            startIcon={<Delete />}
                            onClick={() => handleDeleteClick(product)}
                            disabled={product.is_active !== 1}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        ) : (
          <Box>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {editMode ? 'Edit Product' : 'Add New Product'}
              </Typography>
              <IconButton onClick={handleCancel} size="small">
                <Cancel />
              </IconButton>
            </Box>

     <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

{/* Category Card */}
<Card>
  <CardContent>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
      Category
    </Typography>
    
    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Category *
      </Typography>
      <TextField
        select
        fullWidth
        value={currentProduct.category_id || ''}
        onChange={(e) => {
          handleInputChange('category_id', e.target.value);
          handleInputChange('sub_category_id', '');
          handleInputChange('product_code', '');
        }}
        size="small"
        SelectProps={{
          native: true,
        }}
      >
        <option value="">Select Category</option>
        {categories.map((cat) => (
          <option key={cat.cat_id} value={cat.cat_id}>
            {cat.category_name}
          </option>
        ))}
      </TextField>
    </Box>

    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Sub Category *
      </Typography>
      <TextField
        select
        fullWidth
        value={currentProduct.sub_category_id || ''}
        onChange={(e) => {
          const selectedSubCatId = e.target.value;
          handleInputChange('sub_category_id', selectedSubCatId);
          
          const selectedSubCat = subcategories.find(
            sc => sc.sub_cat_id === parseInt(selectedSubCatId)
          );
          
          if (selectedSubCat && selectedSubCat.hsn_code) {
            handleInputChange('hsn_code', selectedSubCat.hsn_code);
          }
          
          if (currentProduct.category_id && selectedSubCatId) {
            fetchProductCode(currentProduct.category_id, selectedSubCatId);
          }
        }}
        size="small"
        disabled={!currentProduct.category_id}
        SelectProps={{
          native: true,
        }}
      >
        <option value="">Select Sub Category</option>
        {subcategories
          .filter(subcat => subcat.cat_id === parseInt(currentProduct.category_id))
          .map((subcat) => (
            <option key={subcat.sub_cat_id} value={subcat.sub_cat_id}>
              {subcat.sub_category_name}
            </option>
          ))}
      </TextField>
    </Box>

    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Brand *
      </Typography>
      <TextField
        select
        fullWidth
        value={currentProduct.brand_id || ''}
        onChange={(e) => handleInputChange('brand_id', e.target.value)}
        size="small"
        SelectProps={{
          native: true,
        }}
      >
        <option value="">Select Brand</option>
        {brands.map((brand) => (
          <option key={brand.brand_id} value={brand.brand_id}>
            {brand.brand_name}
          </option>
        ))}
      </TextField>
    </Box>

    <Box>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Product Code
      </Typography>
      <TextField
        fullWidth
        value={currentProduct.product_code}
        size="small"
        InputProps={{
          readOnly: true,
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            bgcolor: '#f5f5f5'
          }
        }}
      />
    </Box>
  </CardContent>
</Card>

{/* Product Information Card */}
<Card>
  <CardContent>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
      Product Information
    </Typography>

    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Product Name *
      </Typography>
      <TextField
        fullWidth
        value={currentProduct.product_name}
        onChange={(e) => handleInputChange('product_name', e.target.value)}
        size="small"
      />
    </Box>

    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Product Name in Tamil
      </Typography>
      <TextField
        fullWidth
        value={currentProduct.product_lang_name}
        onChange={(e) => handleInputChange('product_lang_name', e.target.value)}
        size="small"
      />
    </Box>

    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Product Short Name
      </Typography>
      <TextField
        fullWidth
        value={currentProduct.product_sh_name}
        onChange={(e) => handleInputChange('product_sh_name', e.target.value)}
        size="small"
      />
    </Box>

    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Product Printing Name
      </Typography>
      <TextField
        fullWidth
        value={currentProduct.product_prn_name}
        onChange={(e) => handleInputChange('product_prn_name', e.target.value)}
        size="small"
      />
    </Box>

    <Box sx={{ mb: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Description
      </Typography>
      <TextField
        fullWidth
        value={currentProduct.product_description}
        onChange={(e) => handleInputChange('product_description', e.target.value)}
        size="small"
      />
    </Box>

    <Box>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Product Active
      </Typography>
      <FormControlLabel
        control={
          <Checkbox
            checked={currentProduct.is_active === 1}
            onChange={(e) => handleInputChange('is_active', e.target.checked ? 1 : 0)}
          />
        }
        label="Active"
      />
    </Box>
  </CardContent>
</Card>

<Card>
  <CardContent>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
      Product Classification
    </Typography>

    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          HSN Code
        </Typography>
        <TextField
          fullWidth
          value={currentProduct.hsn_code}
          size="small"
          InputProps={{
            readOnly: true,
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: '#f5f5f5'
            }
          }}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Unit of Measurement *
        </Typography>
        <TextField
          select
          fullWidth
          value={currentProduct.uom_id || ''}
          onChange={(e) => handleInputChange('uom_id', e.target.value)}
          size="small"
          SelectProps={{
            native: true,
          }}
        >
          <option value="">Select UOM</option>
          {uoms.map((uom) => (
            <option key={uom.uom_id} value={uom.uom_id}>
              {uom.uom_name}
            </option>
          ))}
        </TextField>
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Product Type
        </Typography>
        <TextField
          select
          fullWidth
          value={currentProduct.product_type || ''}
          onChange={(e) => handleInputChange('product_type', e.target.value)}
          size="small"
          SelectProps={{
            native: true,
          }}
        >
          <option value="">Select Product Type</option>
          <option value="normal">Normal</option>
          <option value="batch">Batch</option>
          <option value="serial">Serial</option>
          <option value="service">Service</option>
          <option value="raw">Raw</option>
          <option value="finished">Finished</option>
        </TextField>
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Stock Location
        </Typography>
        <TextField
          type="number"
          fullWidth
          value={currentProduct.location_id}
          onChange={(e) => handleInputChange('location_id', e.target.value)}
          size="small"
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Batch Item
        </Typography>
        <FormControlLabel
          control={
            <Checkbox
              checked={currentProduct.is_batch === 1}
              onChange={(e) => handleInputChange('is_batch', e.target.checked ? 1 : 0)}
            />
          }
          label="Is Batch Item"
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Serial Item
        </Typography>
        <FormControlLabel
          control={
            <Checkbox
              checked={currentProduct.serial_item === 1}
              onChange={(e) => handleInputChange('serial_item', e.target.checked ? 1 : 0)}
          />
        }
        label="Is Serial Item"
      />
    </Grid>
  </Grid>
</CardContent>
</Card>
<Card>
  <CardContent>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
      Price Information
    </Typography>

    <Grid container spacing={2}>
      <Grid item xs={12} sm={6} md={4}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Maximum Retail Price
        </Typography>
        <TextField
          type="number"
          fullWidth
          value={currentProduct.mrp_price}
          onChange={(e) => handleInputChange('mrp_price', e.target.value)}
          size="small"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Retail Price
        </Typography>
        <TextField
          type="number"
          fullWidth
          value={currentProduct.retail_price}
          onChange={(e) => handleInputChange('retail_price', e.target.value)}
          size="small"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Purchase Price
        </Typography>
        <TextField
          type="number"
          fullWidth
          value={currentProduct.purchase_price}
          onChange={(e) => handleInputChange('purchase_price', e.target.value)}
          size="small"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Profit Margin
        </Typography>
        <TextField
          type="number"
          fullWidth
          value={currentProduct.profit_margin}
          onChange={(e) => handleInputChange('profit_margin', e.target.value)}
          size="small"
        />
      </Grid>
<Grid item xs={12} sm={6} md={4}>
  <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
    Tax Rate (%)
  </Typography>
  <TextField
    type="number"
    fullWidth
    value={currentProduct.tax_rate}
    onChange={(e) => handleInputChange('tax_rate', e.target.value)}
    size="small"
    inputProps={{ min: 0, max: 100, step: 0.01 }}
  />
</Grid>
      <Grid item xs={12} sm={6} md={4}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Discount Allowed
        </Typography>
        <FormControlLabel
          control={
            <Checkbox
              checked={currentProduct.is_discount_allowed === 1}
              onChange={(e) => handleInputChange('is_discount_allowed', e.target.checked ? 1 : 0)}
            />
          }
          label="Allow Discount"
        />
      </Grid>

      <Grid item xs={12} sm={6} md={4}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Discount Percentage
        </Typography>
        <TextField
          type="number"
          fullWidth
          value={currentProduct.discount_percentage}
          onChange={(e) => handleInputChange('discount_percentage', e.target.value)}
          size="small"
        />
      </Grid>
    </Grid>
  </CardContent>
</Card>
<Card>
  <CardContent>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
      Expiry
    </Typography>

    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Shelf Life Days
        </Typography>
        <TextField
          type="number"
          fullWidth
          value={currentProduct.shelf_life_days}
          onChange={(e) => handleInputChange('shelf_life_days', e.target.value)}
          size="small"
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Expiry Alert Days
        </Typography>
        <TextField
          type="number"
          fullWidth
          value={currentProduct.expiry_alert_days}
          onChange={(e) => handleInputChange('expiry_alert_days', e.target.value)}
          size="small"
        />
      </Grid>
    </Grid>
  </CardContent>
</Card>
<Card>
  <CardContent>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
      Stock Level
    </Typography>

    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Lead Time Days
        </Typography>
        <TextField
          placeholder="How many days your supplier takes to deliver the item after you place the purchase order"
          type="number"
          fullWidth
          value={currentProduct.lead_time_days}
          onChange={(e) => handleInputChange('lead_time_days', e.target.value)}
          size="small"
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Reorder Point
        </Typography>
        <TextField
          placeholder="Minimum stock level at which you must place a new purchase order so that you don't run out of stock"
          type="number"
          fullWidth
          value={currentProduct.reorder_point}
          onChange={(e) => handleInputChange('reorder_point', e.target.value)}
          size="small"
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Reorder Quantity
        </Typography>
        <TextField
          placeholder="How much quantity you should order when stock reaches the reorder point"
          type="number"
          fullWidth
          value={currentProduct.reorder_qty}
          onChange={(e) => handleInputChange('reorder_qty', e.target.value)}
          size="small"
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
          Maximum Stock
        </Typography>
        <TextField
          placeholder="The maximum quantity you allow in the warehouse to avoid over-stocking"
          type="number"
          fullWidth
          value={currentProduct.maximum_allowed_stock}
          onChange={(e) => handleInputChange('maximum_allowed_stock', e.target.value)}
          size="small"
        />
      </Grid>
    </Grid>
  </CardContent>
</Card>
{/* Product Image Upload Card */}
<Card>
  <CardContent>
    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
      Product Image
    </Typography>
    
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
        Upload Image
      </Typography>
      <input
        accept="image/*"
        style={{ display: 'none' }}
        id="product-image-upload"
        type="file"
        onChange={handleImageSelect}
      />
      <label htmlFor="product-image-upload">
        <Box sx={{ 
          border: '2px dashed #ccc', 
          borderRadius: '8px', 
          p: 2,
          cursor: 'pointer',
          textAlign: 'center',
          '&:hover': {
            borderColor: '#1976d2',
            bgcolor: '#f5f5f5'
          }
        }}>
          {imagePreview ? (
            <Avatar 
              src={imagePreview} 
              variant="rounded"
              sx={{ width: 100, height: 100, mx: 'auto', mb: 1 }}
            />
          ) : (
            <CloudUpload sx={{ fontSize: 40, color: '#ccc', mb: 1 }} />
          )}
          <Typography variant="body2" color="text.secondary">
            {imagePreview ? 'Click to change image' : 'Click to upload image'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Maximum size: 5MB
          </Typography>
        </Box>
      </label>
    </Box>
  </CardContent>
</Card>

</Box>

            {/* Action Buttons - Moved outside Grid, centered */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
              <Button 
                variant="outlined"
                startIcon={<Cancel />}
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <Button 
                variant="contained"
                startIcon={<Save />}
                onClick={handleSubmit}
                disabled={submitting || uploadingImage}
              >
                {submitting ? 'Saving...' : uploadingImage ? 'Uploading...' : editMode ? 'Update' : 'Save'}
              </Button>
            </Box>
          </Box>
        )}

        <Dialog open={deleteDialog.open} onClose={handleCloseDeleteDialog}>
          <DialogTitle>Delete Product</DialogTitle>
          <Divider />
          <DialogContent>
            <Typography>
              Are you sure you want to delete <strong>{deleteDialog.productName}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDeleteDialog}>Cancel</Button>
            <Button onClick={handleDeleteProduct} color="error">Delete</Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}