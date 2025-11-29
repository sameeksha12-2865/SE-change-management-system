
import React, { useEffect } from 'react';
import { useNotifications } from '../contexts/NotificationContext';
import { NotificationType } from '../types';
import { BellIcon, CheckCircleIcon } from './Icons';

interface NotificationCenterProps {
    onClose: () => void;
}

const getIconForType = (type: NotificationType) => {
    switch(type) {
        case NotificationType.SUCCESS: return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
        case NotificationType.ASSIGNMENT: return <BellIcon className="w-5 h-5 text-blue-500" />;
        default: return <BellIcon className="w-5 h-5 text-gray-400" />;
    }
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ onClose }) => {
    const { notifications, markAsRead, markAllAsRead } = useNotifications();
    const persistentNotifications = notifications.filter(n => !n.isToast);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    return (
        <div className="absolute top-full right-0 mt-2 w-80 max-w-sm bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 z-50 animate-fade-in">
            <div className="flex justify-between items-center p-3 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100">Notifications</h3>
                <button onClick={markAllAsRead} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
                    Mark all as read
                </button>
            </div>
            <div className="max-h-96 overflow-y-auto">
                {persistentNotifications.length === 0 ? (
                    <p className="text-center text-gray-500 py-6">No new notifications</p>
                ) : (
                    <ul>
                        {persistentNotifications.map(n => (
                            <li 
                                key={n.id} 
                                className={`flex items-start p-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${!n.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                            >
                                <div className="flex-shrink-0 mt-1 mr-3">
                                    {getIconForType(n.type)}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-700 dark:text-gray-300">{n.message}</p>
                                    <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                                </div>
                                {!n.read && (
                                    <button onClick={() => markAsRead(n.id)} title="Mark as read" className="ml-2 mt-1">
                                        <span className="block h-2.5 w-2.5 rounded-full bg-blue-500"></span>
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <div className="p-2 bg-gray-50 dark:bg-gray-900/50 text-center border-t border-gray-200 dark:border-gray-700">
                <button onClick={onClose} className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                    Close
                </button>
            </div>
        </div>
    );
};

export default NotificationCenter;