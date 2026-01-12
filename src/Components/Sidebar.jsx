import React, { useState } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Box,
  useMediaQuery,
  useTheme,
  Tooltip,
} from '@mui/material';
import {
  Dashboard,
  Storage,
  ExpandLess,
  ExpandMore,
  AccountTree,
  Public,
  LocationCity,
  Place,
  Business,
  Category,
  AccountTreeOutlined,
  Straighten,
  LocalOffer,
  Inventory,
  ShoppingCart,
  Settings,
  PriceChange,
  Assignment,
  AccountBalance,
  Book,
  Inventory2,
  People,
  PointOfSale,
  ReceiptLong,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 260;
const collapsedWidth = 70;

const Sidebar = ({ mobileOpen, handleDrawerToggle, desktopOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [openGeneralMasters, setOpenGeneralMasters] = useState(false);
  const [openProductMasters, setOpenProductMasters] = useState(false);
  const [openPricingMasters, setOpenPricingMasters] = useState(false);
  const [openAccountingMasters, setOpenAccountingMasters] = useState(false);
  const [openSales, setOpenSales] = useState(false);
  const [openStore, setOpenStore] = useState(false);

  const handleGeneralMastersClick = () => {
    setOpenGeneralMasters(!openGeneralMasters);
  };

  const handleProductMastersClick = () => {
    setOpenProductMasters(!openProductMasters);
  };

  const handlePricingMastersClick = () => {
    setOpenPricingMasters(!openPricingMasters);
  };

  const handleAccountingMastersClick = () => {
    setOpenAccountingMasters(!openAccountingMasters);
  };

  const handleSalesClick = () => {
    setOpenSales(!openSales);
  };

  const handleStoreClick = () => {
    setOpenStore(!openStore);
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) {
      handleDrawerToggle();
    }
  };

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    {
      title: 'Dashboard',
      icon: <Dashboard />,
      path: '/dashboard',
    },
    {
      title: 'General Masters',
      icon: <Settings />,
      hasSubmenu: true,
      stateKey: 'general',
      submenus: [
        { title: 'Role Master', icon: <AccountTree />, path: '/role-master' },
        { title: 'User Master', icon: <People />, path: '/user-master' },
        { title: 'State Master', icon: <Public />, path: '/state-master' },
        { title: 'District Master', icon: <LocationCity />, path: '/district-master' },
        { title: 'Area Master', icon: <Place />, path: '/area-master' },
        { title: 'Branch Master', icon: <Business />, path: '/branch-master' },
      ],
    },
    {
      title: 'Product Masters',
      icon: <ShoppingCart />,
      hasSubmenu: true,
      stateKey: 'product',
      submenus: [
        { title: 'Category Master', icon: <Category />, path: '/category-master' },
        { title: 'Sub Category Master', icon: <AccountTreeOutlined />, path: '/subcategory-master' },
        { title: 'UOM Master', icon: <Straighten />, path: '/uom-master' },
        { title: 'Brand Master', icon: <LocalOffer />, path: '/brand-master' },
        { title: 'Product Master', icon: <Inventory />, path: '/product-master' },
        { title: 'Opening Stock Master', icon: <Inventory2 />, path: '/opening-stock-master' },
      ],
    },
    {
      title: 'Pricing Masters',
      icon: <PriceChange />,
      hasSubmenu: true,
      stateKey: 'pricing',
      submenus: [
        { title: 'Price List Master', icon: <Assignment />, path: '/price-list-master' },
        { title: 'Product Price List', icon: <Inventory />, path: '/product-price-list-master' },
      ],
    },
    {
      title: 'Accounting Masters',
      icon: <AccountBalance />,
      hasSubmenu: true,
      stateKey: 'accounting',
      submenus: [
        { title: 'Ledger Master', icon: <Book />, path: '/ledger-master' },
      ],
    },
    {
      title: 'Sales',
      icon: <ReceiptLong />,
      hasSubmenu: true,
      stateKey: 'sales',
      submenus: [
        { title: 'Sales List', icon: <ReceiptLong />, path: '/sales-list' },
        { title: 'Sales Return', icon: <Assignment />, path: '/sales-return' },
        { title: 'Sales Receipt', icon: <PointOfSale />, path: '/sales-reciept' },
      ],
    },
    {
      title: 'Store',
      icon: <Storage />,
      hasSubmenu: true,
      stateKey: 'store',
      submenus: [
        { title: 'Stores In', icon: <Inventory2 />, path: '/stores-in' },
        { title: 'Stores Out', icon: <Storage />, path: '/stores-out' },
      ],
    },
    {
      title: 'Purchase',
      icon: <ShoppingCart />,
      path: '/purchase',
    },
  ];

  const drawerContent = (
    <Box sx={{ height: '100%', bgcolor: '#fafafa', overflow: 'auto' }}>
      <List sx={{ px: !isMobile && !desktopOpen ? 0.5 : 2, py: 2 }}>
        {menuItems.map((item, index) => (
          <React.Fragment key={index}>
            {/* Main Menu Item */}
            <ListItem disablePadding sx={{ mb: 1 }}>
              <Tooltip title={!isMobile && !desktopOpen ? item.title : ''} placement="right">
                <ListItemButton
                  onClick={() => {
                    if (item.hasSubmenu) {
                      if (item.stateKey === 'general') {
                        handleGeneralMastersClick();
                      } else if (item.stateKey === 'product') {
                        handleProductMastersClick();
                      } else if (item.stateKey === 'pricing') {
                        handlePricingMastersClick();
                      } else if (item.stateKey === 'accounting') {
                        handleAccountingMastersClick();
                      } else if (item.stateKey === 'sales') {
                        handleSalesClick();
                      } else if (item.stateKey === 'store') {
                        handleStoreClick();
                      }
                    } else {
                      handleNavigation(item.path);
                    }
                  }}
                  sx={{
                    borderRadius: 0,
                    bgcolor: isActive(item.path) ? '#1976d2' : 'transparent',
                    color: isActive(item.path) ? '#ffffff' : '#666',
                    py: 1.5,
                    px: !isMobile && !desktopOpen ? 1.5 : 2,
                    justifyContent: !isMobile && !desktopOpen ? 'center' : 'flex-start',
                    '&:hover': {
                      bgcolor: isActive(item.path) ? '#1565c0' : '#f0f0f0',
                    },
                    transition: 'all 0.2s',
                    mb: 0.5,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: !isMobile && !desktopOpen ? 'auto' : 40,
                      color: isActive(item.path) ? '#ffffff' : '#666',
                      justifyContent: 'center',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {(isMobile || desktopOpen) && (
                    <>
                      <ListItemText
                        primary={item.title}
                        primaryTypographyProps={{
                          fontSize: '0.875rem',
                          fontWeight: isActive(item.path) ? 600 : 500,
                        }}
                      />
                      {item.hasSubmenu && (
                        item.stateKey === 'general' 
                          ? (openGeneralMasters ? <ExpandLess /> : <ExpandMore />)
                          : item.stateKey === 'product'
                          ? (openProductMasters ? <ExpandLess /> : <ExpandMore />)
                          : item.stateKey === 'pricing'
                          ? (openPricingMasters ? <ExpandLess /> : <ExpandMore />)
                          : item.stateKey === 'accounting'
                          ? (openAccountingMasters ? <ExpandLess /> : <ExpandMore />)
                          : item.stateKey === 'sales'
                          ? (openSales ? <ExpandLess /> : <ExpandMore />)
                          : (openStore ? <ExpandLess /> : <ExpandMore />)
                      )}
                    </>
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>

            {/* Submenu Items */}
            {item.hasSubmenu && (isMobile || desktopOpen) && (
              <Collapse 
                in={
                  item.stateKey === 'general' 
                    ? openGeneralMasters 
                    : item.stateKey === 'product' 
                    ? openProductMasters 
                    : item.stateKey === 'pricing'
                    ? openPricingMasters
                    : item.stateKey === 'accounting'
                    ? openAccountingMasters
                    : item.stateKey === 'sales'
                    ? openSales
                    : openStore
                } 
                timeout="auto" 
                unmountOnExit
              >
                <List component="div" disablePadding sx={{ bgcolor: '#f5f5f5', borderRadius: 0, py: 1, mb: 1 }}>
                  {item.submenus.map((submenu, subIndex) => (
                    <ListItem key={subIndex} disablePadding sx={{ mb: 0.5 }}>
                      <ListItemButton
                        onClick={() => handleNavigation(submenu.path)}
                        sx={{
                          borderRadius: 0,
                          bgcolor: isActive(submenu.path) ? '#1976d2' : 'transparent',
                          color: isActive(submenu.path) ? '#ffffff' : '#666',
                          py: 1.2,
                          pl: 4.5,
                          pr: 2,
                          mx: 1,
                          '&:hover': {
                            bgcolor: isActive(submenu.path) ? '#1565c0' : '#e8e8e8',
                          },
                          transition: 'all 0.2s',
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 36,
                            color: isActive(submenu.path) ? '#ffffff' : '#888',
                          }}
                        >
                          {submenu.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={submenu.title}
                          primaryTypographyProps={{
                            fontSize: '0.813rem',
                            fontWeight: isActive(submenu.path) ? 600 : 400,
                          }}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            )}
          </React.Fragment>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            border: 'none',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: desktopOpen ? drawerWidth : collapsedWidth,
            border: 'none',
            borderRight: '1px solid #e0e0e0',
            top: '64px',
            height: 'calc(100% - 64px)',
            transition: 'width 0.3s ease',
            overflowX: 'hidden',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Sidebar;