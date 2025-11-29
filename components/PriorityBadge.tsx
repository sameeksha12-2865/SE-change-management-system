
import React from 'react';
import { ChangeRequestPriority } from '../types';
import { ArrowUpIcon, ArrowRightIcon, ArrowDownIcon } from './Icons';

interface PriorityBadgeProps {
  priority: ChangeRequestPriority;
  large?: boolean;
}

const priorityConfig: Record<ChangeRequestPriority, { color: string, icon: React.ReactNode, label: string }> = {
  [ChangeRequestPriority.CRITICAL]: { color: 'text-red-600 dark:text-red-400', icon: <ArrowUpIcon className="w-3 h-3"/>, label: 'Critical' },
  [ChangeRequestPriority.HIGH]: { color: 'text-orange-600 dark:text-orange-400', icon: <ArrowUpIcon className="w-3 h-3"/>, label: 'High' },
  [ChangeRequestPriority.MEDIUM]: { color: 'text-yellow-600 dark:text-yellow-400', icon: <ArrowRightIcon className="w-3 h-3"/>, label: 'Medium' },
  [ChangeRequestPriority.LOW]: { color: 'text-green-600 dark:text-green-400', icon: <ArrowDownIcon className="w-3 h-3"/>, label: 'Low' },
};

const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, large = false }) => {
  const config = priorityConfig[priority];
  const sizeClass = large ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs';
  
  return (
    <span className={`inline-flex items-center font-medium rounded-full ${sizeClass} bg-gray-100 dark:bg-gray-700 ${config.color}`}>
      <span className="mr-1">{config.icon}</span>
      {config.label}
    </span>
  );
};

export default React.memo(PriorityBadge);
