
import React, { useState } from 'react';
import { User } from '../types';
import { UsersIcon } from './Icons';

interface LoginPageProps {
  users: User[];
  onLogin: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ users, onLogin }) => {
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const user = users.find(u => u.id === selectedUserId);
    if (user) {
      // Simulate API call
      setTimeout(() => {
        onLogin(user);
        // No need to set isLoading to false, as the component will unmount
      }, 500);
    } else {
      setIsLoading(false);
      alert('Please select a user to log in.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-sm p-8 space-y-8 bg-white rounded-lg shadow-2xl dark:bg-gray-800">
        <div className="flex flex-col items-center">
          <div className="p-3 bg-blue-600 rounded-full">
            <UsersIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-center text-gray-900 dark:text-white">
            Change Management System
          </h1>
          <p className="mt-2 text-sm text-center text-gray-600 dark:text-gray-400">
            Please select a profile to continue
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div>
            <label htmlFor="user-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sign in as</label>
            <select
              id="user-select"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="appearance-none relative block w-full px-3 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
            >
              {users.map(user => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading || !selectedUserId}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 dark:disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
