
import React from 'react';
import { timeAgo } from '../../utils/timeAgo';

interface Activity {
    id: string;
    message: string;
    time: string;
}

interface ActivityFeedProps {
    title: string;
    activities: Activity[];
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ title, activities }) => {
    return (
        <div className="flex justify-center px-6 py-6">
            <div className="space-y-6 w-full max-w-3xl">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 text-center">{title}</h3>
                {activities.length > 0 ? (
                    <ul className="space-y-4">
                        {activities.map((activity, index) => (
                            <li key={activity.id} className="relative pl-6">
                                <div className="absolute left-0 top-1.5 w-2 h-2 rounded-full bg-blue-500"></div>
                                {index < activities.length - 1 && (
                                    <div className="absolute left-[3px] top-[10px] h-full w-0.5 bg-gray-200 dark:bg-gray-700"></div>
                                )}
                                <p className="text-sm text-gray-700 dark:text-gray-300">{activity.message}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{timeAgo(new Date(activity.time))}</p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="flex items-center justify-center h-48 text-gray-500 dark:text-gray-400 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                        No recent activity.
                    </div>
                )}
            </div>
        </div>
    );
};

export default React.memo(ActivityFeed);
