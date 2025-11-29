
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
  const { id, title, status, priority, assignee, type, updatedAt, createdAt } = changeRequest;

  const formatType = type
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const formatDate = (value: string) => new Date(value).toLocaleDateString();
  const formatTime = (value: string) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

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
      className={`cursor-pointer rounded-2xl border transition transform duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-blue-500 ${
        isSelected
          ? 'border-blue-300 bg-blue-50/60 dark:border-blue-600/60 dark:bg-blue-900/30 shadow-inner'
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/40 hover:-translate-y-0.5 hover:shadow-lg'
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-base text-gray-800 dark:text-gray-100 pr-2">{title}</h3>
              <span className="text-xs font-mono text-gray-500 dark:text-gray-400">{id}</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={status} />
              <PriorityBadge priority={priority} />
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-gray-600 dark:text-gray-300">
            <div className="flex items-center gap-3">
              <span className="text-gray-500 dark:text-gray-400">Type</span>
              <span className="font-medium text-gray-700 dark:text-gray-200">{formatType}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500 dark:text-gray-400">Assignee</span>
              {assignee ? (
                <div className="flex items-center gap-2">
                  <img src={assignee.avatarUrl} alt={assignee.name} className="w-6 h-6 rounded-full" />
                  <span className="font-medium text-gray-700 dark:text-gray-200">{assignee.name}</span>
                </div>
              ) : (
                <span className="font-medium text-gray-500">Unassigned</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-400 dark:text-gray-500 pt-1">
            <span>Opened {formatDate(createdAt)}</span>
            <span>Updated {formatDate(updatedAt)}</span>
            <span>Last touched {formatTime(updatedAt)}</span>
          </div>
        </div>
      </div>
    </li>
  );
};

export default React.memo(ChangeRequestListItem);