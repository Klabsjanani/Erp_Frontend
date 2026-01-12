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
  Select,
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

export default function BranchMaster() {
  const [branches, setBranches] = useState([]);
  const [areas, setAreas] = useState([]);
  const [regions, setRegions] = useState([]);
  const [circles, setCircles] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [villages, setVillages] = useState([]);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentBranch, setCurrentBranch] = useState({ 
    id: null, 
    branch_name: '', 
    branch_type: '',
    area_id: '',
    region_id: '',
    circle_id: '',
    block_id: '',
    village_id: '',
    service_type_id: '',
    store_legal_name: '',
    store_brand_name: '',
    address_line1: '',
    address_line2: '',
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, branchId: null, branchName: '' });

  const fetchAreas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/area/list`, {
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
      }
    } catch (error) {
      console.error('Error fetching areas:', error);
      setAreas([]);
    }
  };

  const fetchRegions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/regions`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setRegions(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching regions:', error);
      setRegions([]);
    }
  };

  const fetchCircles = async (regionId) => {
    if (!regionId) {
      setCircles([]);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/circles?region_id=${regionId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCircles(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching circles:', error);
      setCircles([]);
    }
  };

  const fetchBlocks = async (regionId, circleId) => {
    if (!regionId || !circleId) {
      setBlocks([]);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/blocks?region_id=${regionId}&circle_id=${circleId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setBlocks(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching blocks:', error);
      setBlocks([]);
    }
  };

  const fetchVillages = async (regionId, circleId, blockId) => {
    if (!regionId || !circleId || !blockId) {
      setVillages([]);
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/villages?region_id=${regionId}&circle_id=${circleId}&block_id=${blockId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setVillages(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching villages:', error);
      setVillages([]);
    }
  };

  const fetchServiceTypes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/service`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setServiceTypes(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching service types:', error);
      setServiceTypes([]);
    }
  };

  const fetchBranches = async () => {
    setLoading(true);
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
        if (Array.isArray(data)) {
          setBranches(data);
        } else if (data.branches && Array.isArray(data.branches)) {
          setBranches(data.branches);
        } else if (data.data && Array.isArray(data.data)) {
          setBranches(data.data);
        } else {
          setBranches([]);
        }
      } else {
        setBranches([]);
        showSnackbar('Failed to fetch branches', 'error');
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
      setBranches([]);
      showSnackbar('Error loading branches', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
    fetchRegions();
    fetchServiceTypes();
    fetchBranches();
  }, []);

  const handleRegionChange = (regionId) => {
    setCurrentBranch({ 
      ...currentBranch, 
      region_id: regionId,
      circle_id: '',
      block_id: '',
      village_id: ''
    });
    setCircles([]);
    setBlocks([]);
    setVillages([]);
    if (regionId) {
      fetchCircles(regionId);
    }
  };

  const handleCircleChange = (circleId) => {
    setCurrentBranch({ 
      ...currentBranch, 
      circle_id: circleId,
      block_id: '',
      village_id: ''
    });
    setBlocks([]);
    setVillages([]);
    if (circleId && currentBranch.region_id) {
      fetchBlocks(currentBranch.region_id, circleId);
    }
  };

  const handleBlockChange = (blockId) => {
    setCurrentBranch({ 
      ...currentBranch, 
      block_id: blockId,
      village_id: ''
    });
    setVillages([]);
    if (blockId && currentBranch.region_id && currentBranch.circle_id) {
      fetchVillages(currentBranch.region_id, currentBranch.circle_id, blockId);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddBranch = () => {
    setCurrentBranch({ 
      id: null, 
      branch_name: '', 
      branch_type: '',
      area_id: '',
      region_id: '',
      circle_id: '',
      block_id: '',
      village_id: '',
      service_type_id: '',
      store_legal_name: '',
      store_brand_name: '',
      address_line1: '',
      address_line2: '',
    });
    setEditMode(false);
    setCircles([]);
    setBlocks([]);
    setVillages([]);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

const handleEditBranch = async (branch) => {
  try {
    const token = localStorage.getItem('token');
    const branchId = branch.branch_id || branch.id;
    const response = await fetch(`${API_BASE_URL}/api/branch/list_by_id/${branchId}`, {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      const result = await response.json();
      const data = result.data || result;
      
      setCurrentBranch({ 
        id: branchId, 
        branch_name: data.branch_name,
        branch_type: data.branch_type,
        area_id: data.area_id,
        region_id: data.region_id,
        circle_id: data.circle_id,
        block_id: data.block_id,
        village_id: data.village_id,
        service_type_id: data.service_type_id,
        store_legal_name: data.store_legal_name || '',
        store_brand_name: data.store_brand_name || '',
        address_line1: data.address_line1 || '',
        address_line2: data.address_line2 || '',
      });
      
      if (data.region_id) {
        await fetchCircles(data.region_id);
        if (data.circle_id) {
          await fetchBlocks(data.region_id, data.circle_id);
          if (data.block_id) {
            await fetchVillages(data.region_id, data.circle_id, data.block_id);
          }
        }
      }
      
      setEditMode(true);
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showSnackbar('Failed to fetch branch details', 'error');
    }
  } catch (error) {
    console.error('Error fetching branch:', error);
    showSnackbar('Error loading branch details', 'error');
  }
};

  const handleDeleteClick = (branch) => {
    const branchId = branch.branch_id || branch.id;
    setDeleteDialog({ open: true, branchId: branchId, branchName: branch.branch_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, branchId: null, branchName: '' });
  };

  const handleDeleteBranch = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/branch/delete/${deleteDialog.branchId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Branch deleted successfully', 'success');
        fetchBranches();
      } else {
        showSnackbar('Failed to delete branch', 'error');
      }
    } catch (error) {
      console.error('Error deleting branch:', error);
      showSnackbar('Error deleting branch', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentBranch.branch_name.trim()) {
      showSnackbar('Branch name is required', 'error');
      return;
    }
    if (!currentBranch.branch_type.trim()) {
      showSnackbar('Branch type is required', 'error');
      return;
    }
    if (!currentBranch.area_id) {
      showSnackbar('Area is required', 'error');
      return;
    }
    if (!currentBranch.region_id) {
      showSnackbar('Region is required', 'error');
      return;
    }
    if (!currentBranch.circle_id) {
      showSnackbar('Circle is required', 'error');
      return;
    }
    if (!currentBranch.block_id) {
      showSnackbar('Block is required', 'error');
      return;
    }
    if (!currentBranch.village_id) {
      showSnackbar('Village is required', 'error');
      return;
    }
    if (!currentBranch.service_type_id) {
      showSnackbar('Service type is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/branch/update/${currentBranch.id}`
        : `${API_BASE_URL}/api/branch/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          branch_name: currentBranch.branch_name,
          branch_type: currentBranch.branch_type,
          area_id: currentBranch.area_id,
          region_id: currentBranch.region_id,
          circle_id: currentBranch.circle_id,
          block_id: currentBranch.block_id,
          village_id: currentBranch.village_id,
          service_type_id: currentBranch.service_type_id,
          store_legal_name: currentBranch.store_legal_name,
          store_brand_name: currentBranch.store_brand_name,
          address_line1: currentBranch.address_line1,
          address_line2: currentBranch.address_line2,
          is_active: 1
        }),
      });

      if (response.ok) {
        showSnackbar(
          editMode ? 'Branch updated successfully' : 'Branch added successfully',
          'success'
        );
        setShowForm(false);
        fetchBranches();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting branch:', error);
      showSnackbar('Error saving branch', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getRegionName = (regionId) => {
    const region = regions.find(r => r.region_id === regionId);
    return region ? region.region_name : 'N/A';
  };

  const getServiceName = (serviceId) => {
    const service = serviceTypes.find(s => s.service_id === serviceId);
    return service ? service.service_name : 'N/A';
  };

  const filteredBranches = Array.isArray(branches) 
    ? branches.filter((branch) => {
        const matchesSearch = branch.branch_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             branch.branch_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             branch.store_legal_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             branch.store_brand_name?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
      })
    : [];

  return (
    <ThemeProvider theme={lightTheme}>
      <Box sx={{ p: 3, bgcolor: 'background.default', minHeight: '100vh' }}>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: '#1a1a1a' }}>
          Branch Master
        </Typography>

        {showForm && (
          <Card sx={{ mb: 3, borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {editMode ? 'Edit Branch' : 'Add New Branch'}
                </Typography>
                <Button size="small" onClick={() => setShowForm(false)} sx={{ minWidth: 'auto' }}>
                  <Close />
                </Button>
              </Box>
<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
  {/* Branch Type */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Branch Type *
    </Typography>
    <Select
      fullWidth
      size="small"
      displayEmpty
      value={currentBranch.branch_type}
      onChange={(e) => setCurrentBranch({ ...currentBranch, branch_type: e.target.value })}
      sx={{ borderRadius: '8px' }}
    >
      <MenuItem value="" disabled>Select Branch Type</MenuItem>
      <MenuItem value="HO">HO</MenuItem>
      <MenuItem value="Retail Store">Retail Store</MenuItem>
      <MenuItem value="Godown">Godown</MenuItem>
    </Select>
  </Box>

  {/* Service Type */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Service Type *
    </Typography>
    <Select
      fullWidth
      size="small"
      displayEmpty
      value={currentBranch.service_type_id}
      onChange={(e) => setCurrentBranch({ ...currentBranch, service_type_id: e.target.value })}
      sx={{ borderRadius: '8px' }}
    >
      <MenuItem value="" disabled>Select Service Type</MenuItem>
      {serviceTypes.map((service) => (
        <MenuItem key={service.service_id} value={service.service_id}>
          {service.service_name}
        </MenuItem>
      ))}
    </Select>
  </Box>

  {/* Branch Name */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Branch Name *
    </Typography>
    <TextField
      fullWidth
      size="small"
      placeholder="Enter branch name"
      value={currentBranch.branch_name}
      onChange={(e) => setCurrentBranch({ ...currentBranch, branch_name: e.target.value })}
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
    />
  </Box>

  {/* Store Legal Name */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Branch Legal Name
    </Typography>
    <TextField
      fullWidth
      size="small"
      placeholder="Enter legal name"
      value={currentBranch.store_legal_name}
      onChange={(e) => setCurrentBranch({ ...currentBranch, store_legal_name: e.target.value })}
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
    />
  </Box>

  {/* Store Brand Name */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Store Brand Name
    </Typography>
    <TextField
      fullWidth
      size="small"
      placeholder="Enter brand name"
      value={currentBranch.store_brand_name}
      onChange={(e) => setCurrentBranch({ ...currentBranch, store_brand_name: e.target.value })}
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
    />
  </Box>

  {/* Address Line 1 */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Address Line 1
    </Typography>
    <TextField
      fullWidth
      size="small"
      placeholder="Enter address line 1"
      value={currentBranch.address_line1}
      onChange={(e) => setCurrentBranch({ ...currentBranch, address_line1: e.target.value })}
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
    />
  </Box>

  {/* Address Line 2 */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Address Line 2
    </Typography>
    <TextField
      fullWidth
      size="small"
      placeholder="Enter address line 2"
      value={currentBranch.address_line2}
      onChange={(e) => setCurrentBranch({ ...currentBranch, address_line2: e.target.value })}
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
    />
  </Box>

  {/* Area Name */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Area Name *
    </Typography>
    <Select
      fullWidth
      size="small"
      displayEmpty
      value={currentBranch.area_id}
      onChange={(e) => setCurrentBranch({ ...currentBranch, area_id: e.target.value })}
      sx={{ borderRadius: '8px' }}
    >
      <MenuItem value="" disabled>Select Area</MenuItem>
      {areas.map((area) => (
        <MenuItem key={area.area_id || area.id} value={area.area_id || area.id}>
          {area.area_name}
        </MenuItem>
      ))}
    </Select>
  </Box>

  {/* Region */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Region *
    </Typography>
    <Select
      fullWidth
      size="small"
      displayEmpty
      value={currentBranch.region_id}
      onChange={(e) => handleRegionChange(e.target.value)}
      sx={{ borderRadius: '8px' }}
    >
      <MenuItem value="" disabled>Select Region</MenuItem>
      {regions.map((region) => (
        <MenuItem key={region.region_id} value={region.region_id}>
          {region.region_name}
        </MenuItem>
      ))}
    </Select>
  </Box>

  {/* Circle */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Circle *
    </Typography>
    <Select
      fullWidth
      size="small"
      displayEmpty
      disabled={!currentBranch.region_id}
      value={currentBranch.circle_id}
      onChange={(e) => handleCircleChange(e.target.value)}
      sx={{ borderRadius: '8px' }}
    >
      <MenuItem value="" disabled>Select Circle</MenuItem>
      {circles.map((circle) => (
        <MenuItem key={circle.circle_id} value={circle.circle_id}>
          {circle.circle_name}
        </MenuItem>
      ))}
    </Select>
  </Box>

  {/* Block */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Block *
    </Typography>
    <Select
      fullWidth
      size="small"
      displayEmpty
      disabled={!currentBranch.circle_id}
      value={currentBranch.block_id}
      onChange={(e) => handleBlockChange(e.target.value)}
      sx={{ borderRadius: '8px' }}
    >
      <MenuItem value="" disabled>Select Block</MenuItem>
      {blocks.map((block) => (
        <MenuItem key={block.block_id} value={block.block_id}>
          {block.block_name}
        </MenuItem>
      ))}
    </Select>
  </Box>

  {/* Village */}
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Typography sx={{ minWidth: '180px', fontWeight: 500, color: '#555' }}>
      Village *
    </Typography>
    <Select
      fullWidth
      size="small"
      displayEmpty
      disabled={!currentBranch.block_id}
      value={currentBranch.village_id}
      onChange={(e) => setCurrentBranch({ ...currentBranch, village_id: e.target.value })}
      sx={{ borderRadius: '8px' }}
    >
      <MenuItem value="" disabled>Select Village</MenuItem>
      {villages.map((village) => (
        <MenuItem key={village.village_id} value={village.village_id}>
          {village.village_name}
        </MenuItem>
      ))}
    </Select>
  </Box>

  {/* Action Buttons */}
  <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 2 }}>
    <Button 
      onClick={() => setShowForm(false)}
      variant="outlined"
      size="medium"
      sx={{ textTransform: 'none', px: 3 }}
    >
      Cancel
    </Button>
    <Button 
      onClick={handleSubmit} 
      variant="contained" 
      disabled={submitting}
      size="medium"
      sx={{ textTransform: 'none', px: 3 }}
    >
      {submitting ? 'Saving...' : editMode ? 'Update' : 'Add'}
    </Button>
  </Box>
</Box>
            </CardContent>
          </Card>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2 }}>
          <TextField
            placeholder="Search branches..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ width: 300, '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          />
          {!showForm && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAddBranch}
              size="medium"
              sx={{ textTransform: 'none', px: 2.5, py: 0.75 }}
            >
              Add Branch
            </Button>
          )}
        </Box>

{!showForm && (
  <>
    {loading ? (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    ) : filteredBranches.length === 0 ? (
      <Paper sx={{ p: 6, textAlign: 'center', borderRadius: '12px' }}>
        <Typography color="text.secondary">
          {searchQuery
            ? 'No branches found matching your search'
            : 'No branches available. Click "Add Branch" to create one.'}
        </Typography>
      </Paper>
    ) : (
      <TableContainer component={Paper} sx={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#555' }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555' }}>Branch Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555' }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555' }}>Store Name</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555' }}>Region</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555' }}>Service</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#555' }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: '#555' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBranches.map((branch, index) => (
                  <TableRow 
                    key={branch.branch_id || branch.id}
                    sx={{ 
                      bgcolor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      '&:hover': { bgcolor: '#f0f0f0' },
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <TableCell>{index + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{branch.branch_name}</TableCell>
                    <TableCell sx={{ textTransform: 'capitalize' }}>{branch.branch_type}</TableCell>
                    <TableCell>{branch.store_brand_name || 'N/A'}</TableCell>
                    <TableCell>{branch.region_name || getRegionName(branch.region_id)}</TableCell>
                    <TableCell>{branch.service_name || getServiceName(branch.service_type_id)}</TableCell>
                    <TableCell>
                      <Chip 
                        label={branch.is_active === 1 ? 'Active' : 'Inactive'}
                        size="small"
                        sx={{
                          bgcolor: branch.is_active === 1 ? '#e8f5e9' : '#ffebee',
                          color: branch.is_active === 1 ? '#2e7d32' : '#c62828',
                          fontWeight: 500,
                          fontSize: '0.75rem'
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Edit fontSize="small" />}
                          onClick={() => handleEditBranch(branch)}
                          disabled={branch.is_active !== 1}
                          sx={{
                            textTransform: 'none',
                            color: '#1976d2',
                            borderColor: '#1976d2',
                            fontSize: '0.75rem',
                            px: 1.5,
                            '&:hover': { bgcolor: '#e3f2fd', borderColor: '#1976d2' }
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Delete fontSize="small" />}
                          onClick={() => handleDeleteClick(branch)}
                          disabled={branch.is_active !== 1}
                          sx={{
                            textTransform: 'none',
                            color: '#d32f2f',
                            borderColor: '#d32f2f',
                            fontSize: '0.75rem',
                            px: 1.5,
                            '&:hover': { bgcolor: '#ffebee', borderColor: '#d32f2f' }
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

        <Dialog 
          open={deleteDialog.open} 
          onClose={handleCloseDeleteDialog} 
          maxWidth="xs" 
          fullWidth
          PaperProps={{ sx: { borderRadius: '12px' } }}
        >
          <DialogTitle sx={{ fontWeight: 600 }}>Delete Branch</DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2 }}>
            <Typography>
              Are you sure you want to delete <strong>{deleteDialog.branchName}</strong>?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button 
              onClick={handleCloseDeleteDialog}
              variant="outlined"
              sx={{ textTransform: 'none', px: 2 }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleDeleteBranch} 
              variant="contained" 
              color="error"
              sx={{ textTransform: 'none', px: 2 }}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert 
            onClose={handleCloseSnackbar} 
            severity={snackbar.severity}
            sx={{ borderRadius: '8px' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}