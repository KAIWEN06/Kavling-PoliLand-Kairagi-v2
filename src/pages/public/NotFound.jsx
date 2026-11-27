import React from 'react';
import notFoundImg from '../../assets/illustrations/NotFound.webp';
import StateScreen from '../../components/poliland/StateScreen';

const NotFound = () => (
  <StateScreen
    image={notFoundImg}
    title="Halaman tidak ditemukan"
    description="Periksa lagi alamatnya, atau mulai dari Beranda."
  />
);

export default NotFound;
