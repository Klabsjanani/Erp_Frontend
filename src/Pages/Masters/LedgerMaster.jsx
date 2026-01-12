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
  Card,
  CardContent,
  IconButton,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Cancel,
  Save,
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

export default function LedgerMaster() {
  const [ledgers, setLedgers] = useState([]);
  const [ledgerGroups, setLedgerGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentLedger, setCurrentLedger] = useState({
    id: null,
    branch_id: 1,
    ledger_code: '',
    ledger_name: '',
    ledger_print_name: '',
    ledger_type: 'Customer',
    ledger_group_id: 17,
    opening_balance: 0,
    dr_cr: 'Dr',
    pan_no: '',
    gst_no: '',
    area_id: 0,
    is_active: 1,
  });
  const [addresses, setAddresses] = useState([
    {
      address_type: 'Billing',
      address_line1: '',
      address_line2: '',
      area_id: 0,
      city: '',
      state: '',
      pincode: '',
      country: '',
      is_default: 1,
    },
  ]);
  const [contacts, setContacts] = useState([
    {
      contact_type: 'Mobile',
      contact_no: '',
      is_primary: 1,
    },
  ]);
  const [persons, setPersons] = useState([
    {
      person_name: '',
      designation: '',
      mobile_no: '',
      email: '',
      is_primary: 1,
    },
  ]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, ledgerId: null, ledgerName: '' });

  const fetchLedgers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/ledger/list`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setLedgers(data);
        } else if (data.data && Array.isArray(data.data)) {
          setLedgers(data.data);
        } else {
          setLedgers([]);
        }
      } else {
        setLedgers([]);
        showSnackbar('Failed to fetch ledgers', 'error');
      }
    } catch (error) {
      console.error('Error fetching ledgers:', error);
      setLedgers([]);
      showSnackbar('Error loading ledgers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchLedgerGroups = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/common_api/ledger_group/custom_list`, {
        method: 'POST',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fields: ["ledger_group_id", "group_sno", "group_code", "group_name"]
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        const groupData = data.data || data || [];
        setLedgerGroups(Array.isArray(groupData) ? groupData : []);
      }
    } catch (error) {
      console.error('Error fetching ledger groups:', error);
    }
  };

  useEffect(() => {
    fetchLedgers();
    fetchLedgerGroups();
  }, []);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddLedger = () => {
    setCurrentLedger({
      id: null,
      branch_id: 1,
      ledger_code: '',
      ledger_name: '',
      ledger_print_name: '',
      ledger_type: 'Customer',
      ledger_group_id: 17,
      opening_balance: 0,
      dr_cr: 'Dr',
      pan_no: '',
      gst_no: '',
      area_id: 0,
      is_active: 1,
    });
    setAddresses([
      {
        address_type: 'Billing',
        address_line1: '',
        address_line2: '',
        area_id: 0,
        city: '',
        state: '',
        pincode: '',
        country: '',
        is_default: 1,
      },
    ]);
    setContacts([
      {
        contact_type: 'Mobile',
        contact_no: '',
        is_primary: 1,
      },
    ]);
    setPersons([
      {
        person_name: '',
        designation: '',
        mobile_no: '',
        email: '',
        is_primary: 1,
      },
    ]);
    setEditMode(false);
    setShowForm(true);
  };

  const handleEditLedger = async (ledger) => {
    try {
      const token = localStorage.getItem('token');
      const ledgerId = ledger.ledger_id || ledger.id;
      const response = await fetch(`${API_BASE_URL}/api/ledger/list_by_id/${ledgerId}`, {
        method: 'GET',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const result = await response.json();
        const headerData = result.data.header || result.data || result;
        
        setCurrentLedger({
          id: ledgerId,
          branch_id: headerData.branch_id || 1,
          ledger_code: headerData.ledger_code || '',
          ledger_name: headerData.ledger_name || '',
          ledger_print_name: headerData.ledger_print_name || '',
          ledger_type: headerData.ledger_type || 'Customer',
          ledger_group_id: headerData.ledger_group_id || '',
          opening_balance: headerData.opening_balance || 0,
          dr_cr: headerData.dr_cr || 'Dr',
          pan_no: headerData.pan_no || '',
          gst_no: headerData.gst_no || '',
          area_id: headerData.area_id || 0,
          is_active: headerData.is_active || 1,
        });

        const addressesData = result.data.addresses || [];
        setAddresses(addressesData.length > 0 ? addressesData : [
          {
            address_type: 'Billing',
            address_line1: '',
            address_line2: '',
            area_id: 0,
            city: '',
            state: '',
            pincode: '',
            country: '',
            is_default: 1,
          },
        ]);

        const contactsData = result.data.contacts || [];
        setContacts(contactsData.length > 0 ? contactsData : [
          {
            contact_type: 'Mobile',
            contact_no: '',
            is_primary: 1,
          },
        ]);

        const personsData = result.data.persons || [];
        setPersons(personsData.length > 0 ? personsData : [
          {
            person_name: '',
            designation: '',
            mobile_no: '',
            email: '',
            is_primary: 1,
          },
        ]);

        setEditMode(true);
        setShowForm(true);
      } else {
        showSnackbar('Failed to fetch ledger details', 'error');
      }
    } catch (error) {
      console.error('Error fetching ledger:', error);
      showSnackbar('Error loading ledger details', 'error');
    }
  };

  const handleDeleteClick = (ledger) => {
    const ledgerId = ledger.ledger_id || ledger.id;
    setDeleteDialog({ open: true, ledgerId: ledgerId, ledgerName: ledger.ledger_name });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, ledgerId: null, ledgerName: '' });
  };

  const handleDeleteLedger = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/ledger/delete/${deleteDialog.ledgerId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        showSnackbar('Ledger deleted successfully', 'success');
        fetchLedgers();
      } else {
        showSnackbar('Failed to delete ledger', 'error');
      }
    } catch (error) {
      console.error('Error deleting ledger:', error);
      showSnackbar('Error deleting ledger', 'error');
    } finally {
      handleCloseDeleteDialog();
    }
  };

  const handleSubmit = async () => {
    if (!currentLedger.ledger_group_id) {
      showSnackbar('Ledger group is required', 'error');
      return;
    }
    if (!currentLedger.ledger_code.trim()) {
      showSnackbar('Ledger code is required', 'error');
      return;
    }
    if (!currentLedger.ledger_name.trim()) {
      showSnackbar('Ledger name is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = editMode 
        ? `${API_BASE_URL}/api/ledger/update/${currentLedger.id}`
        : `${API_BASE_URL}/api/ledger/add`;
      
      const method = editMode ? 'PUT' : 'POST';

      const payload = {
        branch_id: parseInt(currentLedger.branch_id) || 1,
        ledger_code: currentLedger.ledger_code,
        ledger_name: currentLedger.ledger_name,
        ledger_print_name: currentLedger.ledger_print_name,
        ledger_type: currentLedger.ledger_type,
        ledger_group_id: parseInt(currentLedger.ledger_group_id),
        opening_balance: parseFloat(currentLedger.opening_balance) || 0,
        dr_cr: currentLedger.dr_cr,
        pan_no: currentLedger.pan_no,
        gst_no: currentLedger.gst_no,
        area_id: parseInt(currentLedger.area_id) || 0,
        is_active: currentLedger.is_active,
        addresses: addresses,
        contacts: contacts,
        persons: persons,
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
          editMode ? 'Ledger updated successfully' : 'Ledger added successfully',
          'success'
        );
        setShowForm(false);
        fetchLedgers();
      } else {
        const errorData = await response.json();
        showSnackbar(errorData.message || 'Operation failed', 'error');
      }
    } catch (error) {
      console.error('Error submitting ledger:', error);
      showSnackbar('Error saving ledger', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
  };

  const filteredLedgers = Array.isArray(ledgers) 
    ? ledgers.filter((ledger) => 
        ledger.ledger_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ledger.ledger_code?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleInputChange = (field, value) => {
    setCurrentLedger({ ...currentLedger, [field]: value });
  };

  const handleAddAddress = () => {
    setAddresses([...addresses, {
      address_type: 'Shipping',
      address_line1: '',
      address_line2: '',
      area_id: 0,
      city: '',
      state: '',
      pincode: '',
      country: '',
      is_default: 0,
    }]);
  };

  const handleRemoveAddress = (index) => {
    const newAddresses = addresses.filter((_, i) => i !== index);
    setAddresses(newAddresses);
  };

  const handleAddressChange = (index, field, value) => {
    const newAddresses = [...addresses];
    newAddresses[index][field] = value;
    setAddresses(newAddresses);
  };

  const handleAddContact = () => {
    setContacts([...contacts, {
      contact_type: 'Mobile',
      contact_no: '',
      is_primary: 0,
    }]);
  };

  const handleRemoveContact = (index) => {
    const newContacts = contacts.filter((_, i) => i !== index);
    setContacts(newContacts);
  };

  const handleContactChange = (index, field, value) => {
    const newContacts = [...contacts];
    newContacts[index][field] = value;
    setContacts(newContacts);
  };

  const handleAddPerson = () => {
    setPersons([...persons, {
      person_name: '',
      designation: '',
      mobile_no: '',
      email: '',
      is_primary: 0,
    }]);
  };

  const handleRemovePerson = (index) => {
    const newPersons = persons.filter((_, i) => i !== index);
    setPersons(newPersons);
  };

  const handlePersonChange = (index, field, value) => {
    const newPersons = [...persons];
    newPersons[index][field] = value;
    setPersons(newPersons);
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
          Ledger Master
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
                placeholder="Search ledgers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                size="small"
                sx={{ width: 300 }}
              />
              <Button
                variant="contained"
                onClick={handleAddLedger}
                sx={{ textTransform: 'none' }}
              >
                Add Ledger
              </Button>
            </Box>

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
              </Box>
            ) : filteredLedgers.length === 0 ? (
              <Paper sx={{ p: 6, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  {searchQuery ? 'No ledgers found' : 'No ledgers available'}
                </Typography>
              </Paper>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 600 }}>S.No</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Code</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Ledger Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Group</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Opening Balance</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredLedgers.map((ledger, index) => (
                      <TableRow key={ledger.ledger_id || ledger.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{ledger.ledger_code}</TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{ledger.ledger_name}</TableCell>
                        <TableCell>{ledger.ledger_type}</TableCell>
                        <TableCell>{ledger.group_name || '-'}</TableCell>
                        <TableCell>
                          ₹ {parseFloat(ledger.opening_balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {ledger.dr_cr}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={ledger.is_active === 1 ? 'Active' : 'Inactive'}
                            size="small"
                            sx={{
                              bgcolor: ledger.is_active === 1 ? '#e8f5e9' : '#ffebee',
                              color: ledger.is_active === 1 ? '#2e7d32' : '#c62828',
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            startIcon={<Edit />}
                            onClick={() => handleEditLedger(ledger)}
                            disabled={ledger.is_active !== 1}
                            sx={{ mr: 1 }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            startIcon={<Delete />}
                            onClick={() => handleDeleteClick(ledger)}
                            disabled={ledger.is_active !== 1}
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
                {editMode ? 'Edit Ledger' : 'Add New Ledger'}
              </Typography>
              <IconButton onClick={handleCancel} size="small">
                <Cancel />
              </IconButton>
            </Box>

            <Grid container spacing={3}>
{/* Ledger Information Card - USING BOX LAYOUT */}
<Grid item xs={12}>
  <Card>
    <CardContent>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#1976d2' }}>
        Ledger Information
      </Typography>
      
      {/* Line 1: Customer and Ledger Code */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <TextField
            select
            label="Ledger Type"
            fullWidth
            value={currentLedger.ledger_type}
            onChange={(e) => handleInputChange('ledger_type', e.target.value)}
            size="small"
            SelectProps={{
              native: true,
            }}
          >
            <option value="Customer">Customer</option>
            <option value="Supplier">Supplier</option>
            <option value="Bank">Bank</option>
            <option value="Cash">Cash</option>
          </TextField>
        </Box>
        <Box sx={{ flex: 1 }}>
          <TextField
            label="Ledger Code *"
            fullWidth
            value={currentLedger.ledger_code}
            onChange={(e) => handleInputChange('ledger_code', e.target.value)}
            size="small"
          />
        </Box>
      </Box>

      {/* Line 2: Ledger Name */}
      <Box sx={{ mb: 2 }}>
        <TextField
          label="Ledger Name *"
          fullWidth
          value={currentLedger.ledger_name}
          onChange={(e) => handleInputChange('ledger_name', e.target.value)}
          size="small"
        />
      </Box>

      {/* Line 3: Ledger Print Name */}
      <Box sx={{ mb: 2 }}>
        <TextField
          label="Ledger Print Name"
          fullWidth
          value={currentLedger.ledger_print_name}
          onChange={(e) => handleInputChange('ledger_print_name', e.target.value)}
          size="small"
        />
      </Box>

      {/* Line 4: Opening Balance and Dr/Cr */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <TextField
            label="Opening Balance"
            type="number"
            fullWidth
            value={currentLedger.opening_balance}
            onChange={(e) => handleInputChange('opening_balance', e.target.value)}
            size="small"
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <TextField
            select
            label="Dr/Cr"
            fullWidth
            value={currentLedger.dr_cr}
            onChange={(e) => handleInputChange('dr_cr', e.target.value)}
            size="small"
            SelectProps={{
              native: true,
            }}
          >
            <option value="Dr">Dr</option>
            <option value="Cr">Cr</option>
          </TextField>
        </Box>
      </Box>

      {/* Line 5: GST, PAN, Active */}
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <Box sx={{ flex: 1 }}>
          <TextField
            label="GST No"
            fullWidth
            value={currentLedger.gst_no}
            onChange={(e) => handleInputChange('gst_no', e.target.value)}
            size="small"
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <TextField
            label="PAN No"
            fullWidth
            value={currentLedger.pan_no}
            onChange={(e) => handleInputChange('pan_no', e.target.value)}
            size="small"
          />
        </Box>
        <Box sx={{ minWidth: 100 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={currentLedger.is_active === 1}
                onChange={(e) => handleInputChange('is_active', e.target.checked ? 1 : 0)}
              />
            }
            label="Active"
          />
        </Box>
      </Box>
    </CardContent>
  </Card>
</Grid>

              {/* Addresses Card */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2' }}>
                        Addresses
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<Add />}
                        onClick={handleAddAddress}
                        variant="outlined"
                      >
                        Add Address
                      </Button>
                    </Box>
                    {addresses.map((address, index) => (
                      <Box key={index} sx={{ mb: 3, p: 2, bgcolor: '#f9f9f9', borderRadius: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            Address {index + 1}
                          </Typography>
                          {index > 0 && (
                            <IconButton size="small" onClick={() => handleRemoveAddress(index)} color="error">
                              <Delete fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              select
                              label="Address Type"
                              fullWidth
                              value={address.address_type}
                              onChange={(e) => handleAddressChange(index, 'address_type', e.target.value)}
                              size="small"
                              SelectProps={{
                                native: true,
                              }}
                            >
                              <option value="Billing">Billing</option>
                              <option value="Shipping">Shipping</option>
                            </TextField>
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Address Line 1"
                              fullWidth
                              value={address.address_line1}
                              onChange={(e) => handleAddressChange(index, 'address_line1', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Address Line 2"
                              fullWidth
                              value={address.address_line2}
                              onChange={(e) => handleAddressChange(index, 'address_line2', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="City"
                              fullWidth
                              value={address.city}
                              onChange={(e) => handleAddressChange(index, 'city', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="State"
                              fullWidth
                              value={address.state}
                              onChange={(e) => handleAddressChange(index, 'state', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Pincode"
                              fullWidth
                              value={address.pincode}
                              onChange={(e) => handleAddressChange(index, 'pincode', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Country"
                              fullWidth
                              value={address.country}
                              onChange={(e) => handleAddressChange(index, 'country', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={address.is_default === 1}
                                  onChange={(e) => handleAddressChange(index, 'is_default', e.target.checked ? 1 : 0)}
                                />
                              }
                              label="Default Address"
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>

              {/* Contacts Card */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2' }}>
                        Contacts
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<Add />}
                        onClick={handleAddContact}
                        variant="outlined"
                      >
                        Add Contact
                      </Button>
                    </Box>
                    {contacts.map((contact, index) => (
                      <Box key={index} sx={{ mb: 2, p: 2, bgcolor: '#f9f9f9', borderRadius: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            Contact {index + 1}
                          </Typography>
                          {index > 0 && (
                            <IconButton size="small" onClick={() => handleRemoveContact(index)} color="error">
                              <Delete fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              select
                              label="Contact Type"
                              fullWidth
                              value={contact.contact_type}
                              onChange={(e) => handleContactChange(index, 'contact_type', e.target.value)}
                              size="small"
                              SelectProps={{
                                native: true,
                              }}
                            >
                              <option value="Mobile">Mobile</option>
                              <option value="Phone">Phone</option>
                              <option value="Email">Email</option>
                            </TextField>
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Contact No"
                              fullWidth
                              value={contact.contact_no}
                              onChange={(e) => handleContactChange(index, 'contact_no', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={contact.is_primary === 1}
                                  onChange={(e) => handleContactChange(index, 'is_primary', e.target.checked ? 1 : 0)}
                                />
                              }
                              label="Primary Contact"
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>

              {/* Persons Card */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2' }}>
                        Persons
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<Add />}
                        onClick={handleAddPerson}
                        variant="outlined"
                      >
                        Add Person
                      </Button>
                    </Box>
                    {persons.map((person, index) => (
                      <Box key={index} sx={{ mb: 3, p: 2, bgcolor: '#f9f9f9', borderRadius: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            Person {index + 1}
                          </Typography>
                          {index > 0 && (
                            <IconButton size="small" onClick={() => handleRemovePerson(index)} color="error">
                              <Delete fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Person Name"
                              fullWidth
                              value={person.person_name}
                              onChange={(e) => handlePersonChange(index, 'person_name', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Designation"
                              fullWidth
                              value={person.designation}
                              onChange={(e) => handlePersonChange(index, 'designation', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Mobile No"
                              fullWidth
                              value={person.mobile_no}
                              onChange={(e) => handlePersonChange(index, 'mobile_no', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Email"
                              fullWidth
                              value={person.email}
                              onChange={(e) => handlePersonChange(index, 'email', e.target.value)}
                              size="small"
                            />
                          </Grid>

                          <Grid item xs={12}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={person.is_primary === 1}
                                  onChange={(e) => handlePersonChange(index, 'is_primary', e.target.checked ? 1 : 0)}
                                />
                              }
                              label="Primary Person"
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>

              {/* Action Buttons */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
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
                    disabled={submitting}
                  >
                    {submitting ? 'Saving...' : editMode ? 'Update' : 'Save'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}

        <Dialog open={deleteDialog.open} onClose={handleCloseDeleteDialog}>
          <DialogTitle>Delete Ledger</DialogTitle>
          <Divider />
          <DialogContent>
            <Typography>
              Are you sure you want to delete <strong>{deleteDialog.ledgerName}</strong>?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDeleteDialog}>Cancel</Button>
            <Button onClick={handleDeleteLedger} color="error">Delete</Button>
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