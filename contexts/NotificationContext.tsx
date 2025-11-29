import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { Notification, NotificationType } from '../types';

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (message: string, type: NotificationType, options?: { isToast?: boolean }) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

const initialNotifications: Notification[] = [
    { id: 'notif-1', message: 'CR-1003 has been assigned to you.', type: NotificationType.ASSIGNMENT, read: false, createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), isToast: false },
    { id: 'notif-2', message: 'CR-1002 status changed to COMPLETED.', type: NotificationType.INFO, read: true, createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), isToast: false },
]

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const toastTimersRef = React.useRef<Record<string, number>>({});

  const clearToastTimer = useCallback((id: string) => {
    const timerId = toastTimersRef.current[id];
    if (timerId) {
      window.clearTimeout(timerId);
      delete toastTimersRef.current[id];
    }
  }, []);

  const scheduleToastRemoval = useCallback((id: string, duration = 5000) => {
    clearToastTimer(id);
    toastTimersRef.current[id] = window.setTimeout(() => {
      setNotifications(prev => prev.filter(notification => notification.id !== id));
      delete toastTimersRef.current[id];
    }, duration);
  }, [clearToastTimer]);

  const addNotification = useCallback((message: string, type: NotificationType, options: { isToast?: boolean } = { isToast: false }) => {
    const newNotification: Notification = {
      id: `notif-${Date.now()}`,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
      isToast: options.isToast || false,
    };
    setNotifications(prev => [newNotification, ...prev]);

    if (newNotification.isToast) {
      scheduleToastRemoval(newNotification.id);
    }
  }, [scheduleToastRemoval]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const removeNotification = useCallback((id: string) => {
    clearToastTimer(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, [clearToastTimer]);

  // Simulate real-time notifications
  useEffect(() => {
    const interval = setInterval(() => {
        const messages = [
            "New request CR-1006 submitted by Alice.",
            "CR-1004 has been approved.",
            "A new comment was added to CR-1001.",
        ];
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        addNotification(randomMessage, NotificationType.INFO, { isToast: false });
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [addNotification]);


  const value = {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};