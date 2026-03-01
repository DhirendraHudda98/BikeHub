import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { CompareProvider } from './context/CompareContext';
import { RecentlyViewedProvider } from './context/RecentlyViewedContext';
import Header from './components/Header';
import Footer from './components/Footer';
import LiveChat from './components/LiveChat';
import FlashSaleBanner from './components/FlashSale';

import Home from './pages/Home';
import Bikes from './pages/Bikes';
import BikeDetail from './pages/BikeDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import Wishlist from './pages/Wishlist';
import Search from './pages/Search';
import About from './pages/About';
import Contact from './pages/Contact';
import Compare from './pages/Compare';
import OrderDetail from './pages/OrderDetail';
import GiftCardPage from './pages/GiftCards';
import NearbyShops from './components/NearbyShops';

// Layout with Header and Footer
function MainLayout({ children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <FlashSaleBanner />
      <Header />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
      <LiveChat />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <CompareProvider>
              <RecentlyViewedProvider>
                <Router>
                  <Routes>
                    {/* Admin Dashboard - Full screen without Header/Footer */}
                    <Route path="/admin" element={<AdminDashboard />} />
                    
                    {/* Main app with Header/Footer */}
                    <Route path="/" element={<MainLayout><Home /></MainLayout>} />
                    <Route path="/bikes" element={<MainLayout><Bikes /></MainLayout>} />
                    <Route path="/bikes/:id" element={<MainLayout><BikeDetail /></MainLayout>} />
                    <Route path="/cart" element={<MainLayout><Cart /></MainLayout>} />
                    <Route path="/checkout" element={<MainLayout><Checkout /></MainLayout>} />
                    <Route path="/orders" element={<MainLayout><Orders /></MainLayout>} />
                    <Route path="/profile" element={<MainLayout><Profile /></MainLayout>} />
                    <Route path="/dashboard" element={<MainLayout><Dashboard /></MainLayout>} />
                    <Route path="/login" element={<MainLayout><Login /></MainLayout>} />
                    <Route path="/signup" element={<MainLayout><Signup /></MainLayout>} />
                    <Route path="/wishlist" element={<MainLayout><Wishlist /></MainLayout>} />
                    <Route path="/search" element={<MainLayout><Search /></MainLayout>} />
                    <Route path="/about" element={<MainLayout><About /></MainLayout>} />
                    <Route path="/contact" element={<MainLayout><Contact /></MainLayout>} />
                    <Route path="/compare" element={<MainLayout><Compare /></MainLayout>} />
                    <Route path="/orders/:id" element={<MainLayout><OrderDetail /></MainLayout>} />
                    <Route path="/gift-cards" element={<MainLayout><GiftCardPage /></MainLayout>} />
                    <Route path="/nearby-shops" element={<MainLayout><NearbyShops /></MainLayout>} />
                  </Routes>
                </Router>
              </RecentlyViewedProvider>
            </CompareProvider>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
