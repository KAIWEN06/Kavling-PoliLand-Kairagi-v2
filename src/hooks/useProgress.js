import { useState, useEffect, useCallback } from "react";
import { progressService } from "../services/progressService";

export function useProgress(includeInactive = false) {
  const [progressItems, setProgressItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProgress = useCallback(
    async () => {
      try {
        setLoading(true);
        const data = await progressService.getProgress(includeInactive);
        setProgressItems(data);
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
      fetchProgress();
    },
    [fetchProgress]
  );

  return {
    progressItems,
    loading,
    error,
    refreshProgress: fetchProgress,
    createProgress: progressService.createProgress,
    updateProgress: progressService.updateProgress,
    deleteProgress: progressService.deleteProgress,
    uploadImage: progressService.uploadImage
  };
}
