import React from 'react';

interface ActivityLogItem {
  id: string;
  timestamp: string;
  action: string;
  details?: Record<string, any>;
}

interface ActivityLogProps {
  activities: ActivityLogItem[];
}

const ActivityLog: React.FC<ActivityLogProps> = ({ activities }) => {
  if (!activities || activities.length === 0) {
    return <div className="text-sm text-gray-500">No activity yet</div>;
  }

  return (
    <ul className="space-y-2">
      {activities.map((a) => (
        <li key={a.id} className="text-sm bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between">
            <span className="font-medium">{a.action}</span>
            <span className="text-xs text-gray-500">{new Date(a.timestamp).toLocaleString()}</span>
          </div>
          {a.details && (
            <pre className="mt-1 text-xs text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{JSON.stringify(a.details)}</pre>
          )}
        </li>
      ))}
    </ul>
  );
};

export default ActivityLog;
