import React from 'react';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '../Icons';

interface Trend {
    direction: 'up' | 'down';
    value: string;
}

interface KpiCardProps {
    title: string;
    value: string;
    trend: Trend;
    // FIX: Changed icon type from React.ReactNode to React.ReactElement to ensure it's a clonable element.
    // Fix: Specify that the icon prop is a React element that can accept a className prop. This resolves the TypeScript error with React.cloneElement.
    icon: React.ReactElement<{ className?: string }>;
    color: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, trend, icon, color }) => {
    const isUp = trend.direction === 'up';
    const trendColor = isUp ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
    const TrendIcon = isUp ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;

    return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                 <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-lg ${color} bg-opacity-10`}>
                    {/* FIX: Removed unnecessary type cast 'as React.ReactElement' after correcting the prop type. */}
                    {React.cloneElement(icon, { className: "w-5 h-5"})}
                </div>
            </div>
            <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-2">{value}</p>
                <div className={`flex items-center text-xs mt-1 ${trendColor}`}>
                    <TrendIcon className="w-4 h-4 mr-1" />
                    <span>{trend.value}% vs last period</span>
                </div>
            </div>
        </div>
    );
};

export default React.memo(KpiCard);