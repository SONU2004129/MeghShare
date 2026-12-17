import Admin from './pages/Admin';
import React from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Analytics } from '@vercel/analytics/react';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import PreviewPage from './pages/PreviewPage';
import { useTheme } from './hooks/useTheme';

export default function App() {
  // Initialize theme (adds/removes 'dark' class on <html>)
  useTheme();

  return (
    <>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--toast-bg, #fff)',
            color: 'var(--toast-color, #1e293b)',
            borderRadius: '0.75rem',
            fontSize: '0.875rem',
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/dashboard" element={<Admin dashboard />} />
        <Route element={<Layout><Outlet /></Layout>}>
          <Route path="/" element={<HomePage />} />
          <Route path="/preview/:id" element={<PreviewPage />} />
        </Route>
      </Routes>
      <Analytics />
    </>
  );
}
