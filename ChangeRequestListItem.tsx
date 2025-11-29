
import React from 'react';
import { ChangeRequest } from '../types';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

interface ChangeRequestListItemProps {
  changeRequest: ChangeRequest;
  isSelected: boolean;
  onSelect: (cr: ChangeRequest) => void;
}

const ChangeRequestListItem: React.FC<ChangeRequestListItemProps> = ({ changeRequest, isSelected, onSelect }) => {
  const { id, title, status, priority, assignee } = changeRequest;

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(changeRequest);
    }
  };

  return (
    <li
      onClick={() => onSelect(changeRequest)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-pressed={isSelected}
      className={`cursor-pointer p-4 transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-blue-500 ${
        isSelected
          ? 'bg-blue-100 dark:bg-blue-900/50'
          : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-md text-gray-800 dark:text-gray-100 truncate pr-2">{title}</h3>
        <span className="text-xs font-mono text-gray-500">{id}</span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center space-x-2">
          <StatusBadge status={status} />
          <PriorityBadge priority={priority} />
        </div>
        {assignee && (
            <div className="flex items-center space-x-2">
                <span className="text-gray-500 dark:text-gray-400 text-xs">Assignee:</span>
                <img src={assignee.avatarUrl} alt={assignee.name} className="w-5 h-5 rounded-full" />
                <span className="font-medium text-gray-700 dark:text-gray-300 text-xs">{assignee.name.split(' ')[0]}</span>
            </div>
        )}
      </div>
    </li>
  );
};

export default React.memo(ChangeRequestListItem);