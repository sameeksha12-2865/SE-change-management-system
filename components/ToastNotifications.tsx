import React, { useEffect, useState, useCallback } from 'react';
import { useNotifications } from '../contexts/NotificationContext';
import { Notification, NotificationType } from '../types';
import { CheckCircleIcon, ExclamationCircleIcon, XMarkIcon } from './Icons';

const Toast: React.FC<{ notification: Notification; onClose: (id: string) => void }> = ({ notification, onClose }) => {
    const [isExiting, setIsExiting] = useState(false);

    const handleClose = useCallback(() => {
        setIsExiting(true);
        // Wait for animation to finish before calling onClose
        setTimeout(() => {
            onClose(notification.id);
        }, 500);
    }, [onClose, notification.id]);

    useEffect(() => {
        const timer = setTimeout(handleClose, 5000);
        return () => clearTimeout(timer);
    }, [handleClose]);

    const typeClasses = {
        [NotificationType.SUCCESS]: 'bg-green-500',
        [NotificationType.ERROR]: 'bg-red-500',
        [NotificationType.INFO]: 'bg-blue-500',
        [NotificationType.ASSIGNMENT]: 'bg-indigo-500',
    };

    const Icon = {
        [NotificationType.SUCCESS]: CheckCircleIcon,
        [NotificationType.ERROR]: ExclamationCircleIcon,
        [NotificationType.INFO]: ExclamationCircleIcon,
        [NotificationType.ASSIGNMENT]: ExclamationCircleIcon,
    }[notification.type];


    return (
        <div
            className={`flex items-center w-full max-w-xs p-4 mb-4 text-white ${typeClasses[notification.type]} rounded-lg shadow-lg ${isExiting ? 'animate-fade-out-right' : 'animate-fade-in-right'}`}
            role="alert"
        >
            <div className="inline-flex items-center justify-center flex-shrink-0 w-8 h-8">
                <Icon className="w-5 h-5" />
                <span className="sr-only">Icon</span>
            </div>
            <div className="ml-3 text-sm font-normal">{notification.message}</div>
            <button
                type="button"
                className="ml-auto -mx-1.5 -my-1.5 bg-white/20 text-white hover:text-white-900 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-white/30 inline-flex h-8 w-8"
                onClick={handleClose}
                aria-label="Close"
            >
                <span className="sr-only">Close</span>
                <XMarkIcon className="w-5 h-5" />
            </button>
        </div>
    );
};

const ToastNotifications: React.FC = () => {
    const { notifications, removeNotification } = useNotifications();
    
    const toasts = notifications.filter(n => n.isToast);

    return (
        <div className="fixed top-5 right-5 z-[100]">
            {toasts.map(toast => (
                <Toast key={toast.id} notification={toast} onClose={removeNotification} />
            ))}
        </div>
    );
};

export default ToastNotifications;
