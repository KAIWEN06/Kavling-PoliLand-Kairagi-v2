import React from 'react';
import { Link } from 'react-router-dom';
import { SceneBackdrop } from './index';

/** Layar status (tidak ditemukan, perbaikan) dengan adegan yang sama. */
export default function StateScreen({ image, title, description }) {
  return (
    <section className="pl-state">
      <SceneBackdrop height="200px" />
      <img src={image} alt="" />
      <h1>{title}</h1>
      <p>{description}</p>
      <Link to="/" className="pl-btn pl-btn--forest">Kembali ke Beranda</Link>
    </section>
  );
}
