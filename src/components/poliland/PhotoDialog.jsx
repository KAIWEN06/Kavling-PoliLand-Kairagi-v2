import React, { useEffect, useRef } from 'react';

/** Foto diperbesar. <dialog> bawaan sudah menangani fokus dan tombol Escape. */
export default function PhotoDialog({ item, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (item && !ref.current.open) ref.current.showModal();
    if (!item && ref.current.open) ref.current.close();
  }, [item]);

  return (
    <dialog
      ref={ref}
      className="pl-lightbox"
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      aria-label={item?.title || 'Foto'}
    >
      {item && (
        <>
          <img src={item.image_url} alt={item.title} />
          <h3>{item.title}</h3>
          <p>{item.description || item.category}</p>
          <button type="button" className="pl-btn pl-btn--forest w-full" onClick={onClose} autoFocus>
            Tutup
          </button>
        </>
      )}
    </dialog>
  );
}
