
import React from 'react';
import { ChangeRequestStatus } from '../types';

interface StatusBadgeProps {
  status: ChangeRequestStatus;
  large?: boolean;
}

const statusColors: Record<ChangeRequestStatus, string> = {
  [ChangeRequestStatus.PENDING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  [ChangeRequestStatus.APPROVED]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  [ChangeRequestStatus.IN_PROGRESS]: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
  [ChangeRequestStatus.COMPLETED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  [ChangeRequestStatus.REJECTED]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  [ChangeRequestStatus.CLOSED]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, large = false }) => {
  const sizeClass = large ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs';
  return (
    <span className={`inline-flex items-center font-medium rounded-full ${sizeClass} ${statusColors[status]}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

export default React.memo(StatusBadge);
