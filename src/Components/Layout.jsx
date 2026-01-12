import React, { useState } from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleDesktopToggle = () => {
    setDesktopOpen(!desktopOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Header 
        handleDrawerToggle={handleDrawerToggle} 
        handleDesktopToggle={handleDesktopToggle}
        desktopOpen={desktopOpen}
      />
      <Sidebar 
        mobileOpen={mobileOpen} 
        handleDrawerToggle={handleDrawerToggle}
        desktopOpen={desktopOpen}
      />
      
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { 
            xs: '100%',
            sm: desktopOpen ? `calc(100% - 260px)` : `calc(100% - 70px)`
          },
          mt: '64px',
          bgcolor: '#fafafa',
          minHeight: 'calc(100vh - 64px)',
          transition: 'width 0.3s',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;