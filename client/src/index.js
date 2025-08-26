import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import Viewer from './pages/Viewer';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App/>} />
      <Route path="/viewer/:name" element={<Viewer/>} />
      <Route path="/admin" element={<AdminLogin/>} />
      <Route path="/admin/dashboard" element={<AdminDashboard/>} />
    </Routes>
  </BrowserRouter>
);
