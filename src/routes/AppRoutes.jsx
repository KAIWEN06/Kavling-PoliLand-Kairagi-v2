import React from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import Home from "../pages/public/Home";
import About from "../pages/public/About";
import Gallery from "../pages/public/Gallery";
import NotFound from "../pages/public/NotFound";
import Maintenance from "../pages/public/Maintenance";

import SiteplanPage from "../pages/public/Siteplan";
import Lot360Viewer from "../pages/public/Lot360Viewer";

// 1. Tambahkan Import Komponen Autentikasi
import Register from "../pages/auth/Register"; 
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";


const AppRoutes = () => {
  return (
    <Routes>
      {/* Route dengan MainLayout (Memiliki Navbar & Footer) */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="tentang" element={<About />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="siteplan" element={<SiteplanPage />} />
        <Route path="progress" element={<Maintenance />} />
        <Route path="kontak" element={<Maintenance />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* 2. Route Halaman Fullscreen 360° (Di luar MainLayout) */}
      <Route path="lot/:lotNumber/360" element={<Lot360Viewer />} />

      {/* 3. Route Autentikasi (Fullscreen murni tanpa Navbar/Footer) */}
      <Route path="register" element={<Register />} />
      <Route path="login" element={<Login />} />
      <Route path="forgot-password" element={<ForgotPassword />} />
      <Route path="reset-password" element={<ResetPassword />} />
    </Routes>
  );
};

export default AppRoutes;