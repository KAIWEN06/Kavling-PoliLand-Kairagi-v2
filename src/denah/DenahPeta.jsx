// Jembatan React -> Vue. Petanya komponen yang sama dengan aplikasi mobile.
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createApp, h, shallowReactive } from 'vue';
import DenahApp from './DenahApp.vue';
import { useWhatsappLink } from '../hooks/useWhatsapp';
import './denah.css';

export default function DenahPeta({ sharedLotId = '', className = '' }) {
  const hostRef = useRef(null);
  const propsRef = useRef(null);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  // Nomor diambil dari pengaturan kontak, lalu diteruskan sebagai angka saja.
  const whatsapp = useWhatsappLink().replace('https://wa.me/', '');

  useEffect(() => {
    const host = hostRef.current;
    const props = shallowReactive({
      sharedLotId,
      whatsapp,
      onPanorama: (lot) => navigateRef.current(`/lot/${lot.lot_number || lot.polygon_id}/360`),
      onFullscreen: () => {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else host.requestFullscreen?.().catch(() => {});
      },
    });
    propsRef.current = props;

    const mountPoint = document.createElement('div');
    mountPoint.style.height = '100%';
    host.appendChild(mountPoint);
    const app = createApp({ render: () => h(DenahApp, { ...props }) });
    app.mount(mountPoint);

    return () => {
      app.unmount();
      mountPoint.remove();
    };
    // Sekali pasang; perubahan prop diteruskan lewat efek di bawah.
  }, []);

  useEffect(() => {
    if (!propsRef.current) return;
    propsRef.current.sharedLotId = sharedLotId;
    propsRef.current.whatsapp = whatsapp;
  }, [sharedLotId, whatsapp]);

  return <div ref={hostRef} className={`denah-root denah-host ${className}`} />;
}
