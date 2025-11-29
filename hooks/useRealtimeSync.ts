import { useEffect, useCallback } from 'react';
import { ChangeRequest } from '../types';

const STORAGE_KEY = 'cms_change_requests';
const POLL_INTERVAL = 3000; // 3 seconds

interface UseRealtimeSyncProps {
  onDataUpdate: (requests: ChangeRequest[]) => void;
}

export const useRealtimeSync = ({ onDataUpdate }: UseRealtimeSyncProps) => {
  const checkForUpdates = useCallback(() => {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const requests = JSON.parse(storedData);
        onDataUpdate(requests);
      }
    } catch (error) {
      console.error('Failed to sync data:', error);
    }
  }, [onDataUpdate]);

  useEffect(() => {
    // Listen for storage events from other tabs/windows
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const requests = JSON.parse(e.newValue);
          onDataUpdate(requests);
        } catch (error) {
          console.error('Failed to parse storage event:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Poll for updates (for same-tab changes)
    const pollInterval = setInterval(checkForUpdates, POLL_INTERVAL);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(pollInterval);
    };
  }, [checkForUpdates, onDataUpdate]);

  return { checkForUpdates };
};
