import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './Pages/Auth/Login';
import POSScreen from './Pages/Dashboard';
import RoleMaster from './Pages/Masters/RoleMaster';
import StateMaster from './Pages/Masters/StateMaster';
import DistrictMaster from './Pages/Masters/DistrictMaster';
import AreaMaster from './Pages/Masters/AreaMaster';
import BranchMaster from './Pages/Masters/BranchMaster';
import CategoryMaster from './Pages/Masters/CategoryMaster';
import SubCategoryMaster from './Pages/Masters/SubCategoryMaster';
import UOMMaster from './Pages/Masters/UOM';
import BrandMaster from './Pages/Masters/BrandMaster';
import ProductMaster from './Pages/Masters/ProductMaster';
import PriceListMaster from './Pages/Masters/PriceListMaster';
import ProductPriceListMaster from './Pages/Masters/ProductPriceListMaster';
import LedgerMaster from './Pages/Masters/LedgerMaster';
import OpeningStockMaster from './Pages/Masters/OpeningStock';
import Header from './Components/Header';
import { Box } from '@mui/material';
import POS from './Pages/POS/PointOfSales';
import UserMaster from './Pages/Masters/UserMaster';
import StoreOut from './Pages/Stores/StoreOut';
import SalesList from './Pages/POS/SalesList';
import SalesReturn from './Pages/Sales/SalesReturn';
import StoresIn from './Pages/Stores/StoresIn';
import Purchase from './Pages/Puchase/Purchase';
import SalesReceipt from './Pages/Sales/SalesRecipt';
import PurchaseReturn from './Pages/Puchase/PurchaseReturn';
import PurchasePayment from './Pages/Puchase/PurchasePayment';
import Invoice from './Pages/Invoices/Invoice';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const isAuthenticated = localStorage.getItem('isAuthenticated');

  if (!token || !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const isAuthenticated = localStorage.getItem('isAuthenticated');

  if (token && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const Layout = ({ children }) => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';
  const isPOSPage = location.pathname === '/pos';

  // For login page, render without layout
  if (isLoginPage) {
    return <Box>{children}</Box>;
  }

  // For POS page, render without header
  if (isPOSPage) {
    return (
      <Box
        sx={{
          width: '100vw',
          height: '100vh',
          overflow: 'hidden',
        }}
      >
        {children}
      </Box>
    );
  }

  // Normal layout with header only
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: '64px',
          minHeight: 'calc(100vh - 64px)',
          bgcolor: '#f8f9fa',
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <POSScreen />
              </ProtectedRoute>
            }
          />

          <Route
            path="/role-master"
            element={
              <ProtectedRoute>
                <RoleMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/state-master"
            element={
              <ProtectedRoute>
                <StateMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/district-master"
            element={
              <ProtectedRoute>
                <DistrictMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user-master"
            element={
              <ProtectedRoute>
                <UserMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/area-master"
            element={
              <ProtectedRoute>
                <AreaMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/branch-master"
            element={
              <ProtectedRoute>
                <BranchMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/category-master"
            element={
              <ProtectedRoute>
                <CategoryMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/subcategory-master"
            element={
              <ProtectedRoute>
                <SubCategoryMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/uom-master"
            element={
              <ProtectedRoute>
                <UOMMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/brand-master"
            element={
              <ProtectedRoute>
                <BrandMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/product-master"
            element={
              <ProtectedRoute>
                <ProductMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/price-list-master"
            element={
              <ProtectedRoute>
                <PriceListMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/product-price-list-master"
            element={
              <ProtectedRoute>
                <ProductPriceListMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/ledger-master"
            element={
              <ProtectedRoute>
                <LedgerMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/opening-stock-master"
            element={
              <ProtectedRoute>
                <OpeningStockMaster />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pos"
            element={
              <ProtectedRoute>
                <POS />
              </ProtectedRoute>
            }
          />

          <Route
            path="/stores-out"
            element={
              <ProtectedRoute>
                <StoreOut />
              </ProtectedRoute>
            }
          />

          <Route
            path="/sales-list"
            element={
              <ProtectedRoute>
                <SalesList />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/sales-return"
            element={
              <ProtectedRoute>
                <SalesReturn />
              </ProtectedRoute>
            }
          />

          <Route
            path="/stores-in"
            element={
              <ProtectedRoute>
                <StoresIn />
              </ProtectedRoute>
            }
          />

          <Route
            path="/purchase"
            element={
              <ProtectedRoute>
                <Purchase />
              </ProtectedRoute>
            }
          />

          <Route
            path="/sales-reciept"
            element={
              <ProtectedRoute>
                <SalesReceipt />
              </ProtectedRoute>
            }
          />
   <Route
            path="/purchase-return"
            element={
              <ProtectedRoute>
                <PurchaseReturn />
              </ProtectedRoute>
            }
          />
             <Route
            path="/purchase-payment"
            element={
              <ProtectedRoute>
                <PurchasePayment />
              </ProtectedRoute>
            }
          />
             <Route
            path="/invoice"
            element={
              <ProtectedRoute>
                <Invoice />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;