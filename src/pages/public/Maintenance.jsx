import React from 'react';
import maintenanceImg from '../../assets/illustrations/perbaikan.webp';
import StateScreen from '../../components/poliland/StateScreen';

const Maintenance = () => (
  <StateScreen
    image={maintenanceImg}
    title="Halaman sedang diperbaiki"
    description="Coba buka lagi nanti."
  />
);

export default Maintenance;
