import { useState, useEffect, useCallback } from "react";
import { galleryService } from "../services/galleryService";

export function useGallery(includeInactive = false) {
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGallery = useCallback(
    async () => {
      try {
        setLoading(true);
        const data = await galleryService.getGallery(includeInactive);
        setGalleryItems(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [includeInactive]
  );

  useEffect(
    () => {
      fetchGallery();
    },
    [fetchGallery]
  );

  return {
    galleryItems,
    loading,
    error,
    refreshGallery: fetchGallery,
    createGallery: galleryService.createGallery,
    updateGallery: galleryService.updateGallery,
    deleteGallery: galleryService.deleteGallery,
    uploadImage: galleryService.uploadImage
  };
}
