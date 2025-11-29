
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { UsersIcon, ArrowRightOnRectangleIcon, BellIcon } from './Icons';
import { useNotifications } from '../contexts/NotificationContext';
import NotificationCenter from './NotificationCenter';

interface HeaderProps {
  currentUser: User;
  onRequestLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onRequestLogout }) => {
  const { notifications } = useNotifications();
  const [isCenterOpen, setIsCenterOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsCenterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);


  return (
    <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="flex items-center space-x-4">
        <div className="p-2 bg-blue-600 rounded-lg">
          <UsersIcon className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Change Management System</h1>
      </div>
      <div className="flex items-center space-x-4">
        <div className="relative" ref={notificationRef}>
            <button
                onClick={() => setIsCenterOpen(prev => !prev)}
                title="Notifications"
                className="p-2 text-gray-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 focus:ring-blue-500"
                aria-label="Notifications"
            >
                <BellIcon className="w-6 h-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 transform -translate-y-1/2 translate-x-1/2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-800"></span>
                )}
            </button>
            {isCenterOpen && <NotificationCenter onClose={() => setIsCenterOpen(false)} />}
        </div>

        <div className="text-right">
            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                Welcome, {currentUser.name.split(' ')[0]}
            </span>
            <span className="block text-xs text-gray-500 dark:text-gray-400 capitalize">
                {currentUser.role.toLowerCase()}
            </span>
        </div>
        <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-10 h-10 rounded-full"/>
        <button
            onClick={onRequestLogout}
            title="Logout"
            className="p-2 text-gray-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 focus:ring-blue-500"
            aria-label="Logout"
        >
            <ArrowRightOnRectangleIcon className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
};

export default Header;
