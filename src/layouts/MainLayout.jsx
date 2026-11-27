import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FloatingWhatsapp from '../components/landing/FloatingWhatsapp';

const MainLayout = () => {
  const { pathname } = useLocation();
  const isMap = pathname === '/siteplan';

  return (
    <div className={`min-h-screen flex flex-col${isMap ? ' pl-map-layout' : ' pl-has-tabbar'}`}>
      <Navbar />
      <main className="pl-page flex-grow">
        <Outlet />
      </main>
      {/* Denah memakai satu layar penuh, jadi tanpa footer. */}
      {!isMap && <Footer />}
      {pathname === '/' && <FloatingWhatsapp />}
    </div>
  );
};

export default MainLayout;
