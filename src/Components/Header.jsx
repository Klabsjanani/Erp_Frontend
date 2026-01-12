import React, { useState, useRef, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Paper,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
  Drawer,
  ListItem,
  Divider,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Settings,
  ShoppingCart,
  PriceChange,
  AccountBalance,
  ReceiptLong,
  Storage,
  Logout,
  Person,
  AccountTree,
  People,
  Public,
  LocationCity,
  Place,
  Business,
  Category,
  AccountTreeOutlined,
  Straighten,
  LocalOffer,
  Inventory,
  Book,
  Inventory2,
  Assignment,
  PointOfSale,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const menuRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenSubmenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSubmenuToggle = (menuKey) => {
    setOpenSubmenu(openSubmenu === menuKey ? null : menuKey);
  };

  const handleNavigation = (path) => {
    navigate(path);
    setOpenSubmenu(null);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isAuthenticated');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    {
      title: 'Dashboard',
      icon: <Dashboard fontSize="small" />,
      path: '/dashboard',
      key: 'dashboard',
    },
    {
      title: 'General',
      icon: <Settings fontSize="small" />,
      key: 'general',
      submenus: [
        { title: 'Role Master', icon: <AccountTree fontSize="small" />, path: '/role-master' },
        { title: 'User Master', icon: <People fontSize="small" />, path: '/user-master' },
        { title: 'State Master', icon: <Public fontSize="small" />, path: '/state-master' },
        { title: 'District Master', icon: <LocationCity fontSize="small" />, path: '/district-master' },
        { title: 'Area Master', icon: <Place fontSize="small" />, path: '/area-master' },
        { title: 'Branch Master', icon: <Business fontSize="small" />, path: '/branch-master' },
      ],
    },
    {
      title: 'Products',
      icon: <ShoppingCart fontSize="small" />,
      key: 'products',
      submenus: [
        { title: 'Category Master', icon: <Category fontSize="small" />, path: '/category-master' },
        { title: 'Sub Category', icon: <AccountTreeOutlined fontSize="small" />, path: '/subcategory-master' },
        { title: 'UOM Master', icon: <Straighten fontSize="small" />, path: '/uom-master' },
        { title: 'Brand Master', icon: <LocalOffer fontSize="small" />, path: '/brand-master' },
        { title: 'Product Master', icon: <Inventory fontSize="small" />, path: '/product-master' },
           { title: 'Price List', icon: <Assignment fontSize="small" />, path: '/price-list-master' },
        { title: 'Product Prices', icon: <Inventory fontSize="small" />, path: '/product-price-list-master' },
      ],
    },
   
    {
      title: 'Customer',
      icon: <ReceiptLong fontSize="small" />,
      key: 'sales',
      submenus: [
        { title: 'POS', icon: <ReceiptLong fontSize="small" />, path: '/sales-list' },
     {   title: 'Sales',   icon: <ShoppingCart fontSize="small" />,  path: '/invoice',  key: 'Invoice',  },
        { title: 'Sales Return', icon: <Assignment fontSize="small" />, path: '/sales-return' },
        { title: 'Sales Receipt', icon: <PointOfSale fontSize="small" />, path: '/sales-reciept' },
          { title: 'Customer ', icon: <Book fontSize="small" />, path: '/ledger-master' },
      ],
    },
    {
      title: 'Store',
      icon: <Storage fontSize="small" />,
      key: 'store',
      submenus: [
               { title: 'Opening Stock', icon: <Inventory2 fontSize="small" />, path: '/opening-stock-master' },
        { title: 'Stores In', icon: <Inventory2 fontSize="small" />, path: '/stores-in' },
        { title: 'Stores Out', icon: <Storage fontSize="small" />, path: '/stores-out' },
      ],
    },
    {
  title: 'Supplier',
  icon: <ShoppingCart fontSize="small" />,
  key: 'purchase',
  submenus: [
    { title: 'Purchase', icon: <Assignment fontSize="small" />, path: '/purchase' },
        { title: 'Purchase Return', icon: <Assignment fontSize="small" />, path: '/purchase-return' },
    { title: 'Purchase Payment', icon: <PointOfSale fontSize="small" />, path: '/purchase-payment' },
  ],
},
  ];

  // Desktop Menu
  const DesktopMenu = () => (
    <Box ref={menuRef} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      {menuItems.map((item) => (
        <Box 
          key={item.key}
          sx={{ position: 'relative' }}
        >
          {item.submenus ? (
            <>
              <Box
                onClick={() => handleSubmenuToggle(item.key)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  px: 1.5,
                  py: 1,
                  cursor: 'pointer',
                  borderRadius: 1,
                  bgcolor: openSubmenu === item.key ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                  },
                  transition: 'background-color 0.2s',
                }}
              >
                {item.icon}
                <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
                  {item.title}
                </Typography>
              </Box>
              
              {openSubmenu === item.key && (
                <Paper
                  sx={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    mt: 0.5,
                    minWidth: 220,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    borderRadius: 1,
                    zIndex: 1300,
                  }}
                >
                  <List sx={{ py: 1 }}>
                    {item.submenus.map((submenu, index) => (
                      <ListItemButton
                        key={index}
                        onClick={() => handleNavigation(submenu.path)}
                        selected={isActive(submenu.path)}
                        sx={{
                          py: 1.2,
                          px: 2,
                          '&.Mui-selected': {
                            bgcolor: '#e3f2fd',
                            '&:hover': {
                              bgcolor: '#bbdefb',
                            },
                          },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          {submenu.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={submenu.title}
                          primaryTypographyProps={{ fontSize: '0.875rem' }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Paper>
              )}
            </>
          ) : (
            <Box
              onClick={() => handleNavigation(item.path)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1.5,
                py: 1,
                cursor: 'pointer',
                borderRadius: 1,
                bgcolor: isActive(item.path) ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                '&:hover': {
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                },
                transition: 'background-color 0.2s',
              }}
            >
              {item.icon}
              <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
                {item.title}
              </Typography>
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );

  // Mobile Drawer
  const MobileDrawer = () => (
    <Drawer
      anchor="left"
      open={mobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
      PaperProps={{
        sx: { width: 280 },
      }}
    >
      <Box sx={{ p: 2, bgcolor: '#0288d1', color: '#fff' }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          RCS
        </Typography>
      </Box>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <React.Fragment key={item.key}>
            {item.submenus ? (
              <>
                <ListItem disablePadding>
                  <ListItemButton sx={{ py: 1.5 }}>
                    <ListItemIcon sx={{ minWidth: 40, color: '#0288d1' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.title} />
                  </ListItemButton>
                </ListItem>
                {item.submenus.map((submenu, index) => (
                  <ListItem key={index} disablePadding>
                    <ListItemButton
                      onClick={() => handleNavigation(submenu.path)}
                      selected={isActive(submenu.path)}
                      sx={{
                        pl: 6,
                        py: 1.2,
                        '&.Mui-selected': {
                          bgcolor: '#e3f2fd',
                        },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {submenu.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={submenu.title}
                        primaryTypographyProps={{ fontSize: '0.875rem' }}
                      />
                    </ListItemButton>
                  </ListItem>
                ))}
              </>
            ) : (
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  selected={isActive(item.path)}
                  sx={{
                    py: 1.5,
                    '&.Mui-selected': {
                      bgcolor: '#e3f2fd',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40, color: '#0288d1' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.title} />
                </ListItemButton>
              </ListItem>
            )}
          </React.Fragment>
        ))}
      </List>
      <Divider />
      <List>
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout} sx={{ py: 1.5 }}>
            <ListItemIcon sx={{ minWidth: 40, color: '#0288d1' }}>
              <Logout fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </Drawer>
  );

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          bgcolor: '#0288d1',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          {isMobile && (
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setMobileMenuOpen(true)}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: '1.25rem',
              letterSpacing: '0.5px',
            }}
          >
            RCS
          </Typography>

          {!isMobile && (
            <Box sx={{ flexGrow: 1, ml: 3 }}>
              <DesktopMenu />
            </Box>
          )}

          <Box sx={{ flexGrow: 1 }} />

          <IconButton 
            color="inherit" 
            onClick={handleLogout}
            sx={{
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            <Person fontSize="small" sx={{ mr: 0.5 }} />
            {!isMobile && (
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                Logout
              </Typography>
            )}
          </IconButton>
        </Toolbar>
      </AppBar>

      {isMobile && <MobileDrawer />}
    </>
  );
};

export default Header;