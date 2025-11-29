import React, { useState, useMemo } from 'react';
import { ChangeRequest, User, ChangeRequestPriority } from '../types';
import { getDashboardKpis, getPriorityChartData, getCreatedVsResolvedChartData, getTeamPerformanceChartData, getLongestOpenTickets, getRecentActivity } from '../services/dashboardService';

import KpiCard from './dashboard/KpiCard';
import DashboardFilters from './dashboard/DashboardFilters';
import PieChart from './dashboard/charts/PieChart';
import LineChart from './dashboard/charts/LineChart';
import HorizontalBarChart from './dashboard/charts/HorizontalBarChart';
import DashboardTable from './dashboard/DashboardTable';
import ActivityFeed from './dashboard/ActivityFeed';
import { ArrowTrendingUpIcon, ClockIcon } from './Icons';

interface KpiAuxCardProps {
    title: string;
    value: string;
    description: string;
}

const KpiAuxCard: React.FC<KpiAuxCardProps> = ({ title, value, description }) => (
    <div className="bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-sm p-5 flex flex-col gap-2">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{title}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
    </div>
);

interface DashboardProps {
    changeRequests: ChangeRequest[];
    users: User[];
}

const Dashboard: React.FC<DashboardProps> = ({ changeRequests, users }) => {
    const [timeRange, setTimeRange] = useState<number>(30); // in days
    const [selectedPriorities, setSelectedPriorities] = useState<ChangeRequestPriority[]>([]);

    const filteredRequests = useMemo(() => {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - timeRange);

        return changeRequests.filter(cr => {
            const crDate = new Date(cr.createdAt);
            const isAfterStartDate = crDate >= startDate;
            const priorityMatch = selectedPriorities.length === 0 || selectedPriorities.includes(cr.priority);
            return isAfterStartDate && priorityMatch;
        });
    }, [changeRequests, timeRange, selectedPriorities]);

    const kpis = useMemo(() => getDashboardKpis(filteredRequests, changeRequests), [filteredRequests, changeRequests]);
    const priorityChartData = useMemo(() => getPriorityChartData(filteredRequests), [filteredRequests]);
    const timeSeriesData = useMemo(() => getCreatedVsResolvedChartData(filteredRequests, timeRange), [filteredRequests, timeRange]);
    const teamPerformanceData = useMemo(() => getTeamPerformanceChartData(filteredRequests, users), [filteredRequests, users]);
    const longestOpenTickets = useMemo(() => getLongestOpenTickets(changeRequests), [changeRequests]);
    const recentActivity = useMemo(() => getRecentActivity(changeRequests, users), [changeRequests, users]);
    
    const tableColumns = [
        { header: 'Ticket', accessor: 'id' },
        { header: 'Title', accessor: 'title' },
        { header: 'Assignee', accessor: 'assignee' },
        { header: 'Days Open', accessor: 'daysOpen' },
    ];

    return (
        <div className="flex-1 overflow-y-auto bg-gray-100 dark:bg-gray-900/80 py-10">
            <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-14">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-blue-500">Overview</p>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manager Dashboard</h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Track request flow, team performance, and recent activity at a glance.</p>
                    </div>
                    <div className="w-full lg:w-auto">
                        <DashboardFilters 
                            timeRange={timeRange} 
                            setTimeRange={setTimeRange}
                            selectedPriorities={selectedPriorities}
                            setSelectedPriorities={setSelectedPriorities}
                        />
                    </div>
                </div>

                <section className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
                    <KpiCard title="Active Requests" value={kpis.activeRequests.value.toString()} trend={kpis.activeRequests.trend} icon={<ArrowTrendingUpIcon />} color="text-blue-500" />
                    <KpiCard title="Avg Resolution Time" value={kpis.avgResolutionTime.value} trend={kpis.avgResolutionTime.trend} icon={<ClockIcon />} color="text-yellow-500" />
                    <KpiAuxCard title="Team Members" value={users.length.toString()} description="Users with access" />
                    <KpiAuxCard title="Filters Applied" value={selectedPriorities.length.toString()} description="Priority filters" />
                </section>

                <section className="grid gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <div className="bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-sm">
                        <LineChart data={timeSeriesData} title="Created vs. Resolved (Last 30 Days)" />
                    </div>
                    <div className="bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-sm">
                        <PieChart data={priorityChartData} title="Priority Distribution" />
                    </div>
                </section>

                <section className="grid gap-8 lg:grid-cols-5">
                    <div className="lg:col-span-3 bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-sm">
                        <HorizontalBarChart data={teamPerformanceData} title="Resolved by Engineer" />
                    </div>
                    <div className="lg:col-span-2 bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-sm">
                        <ActivityFeed title="Recent Activity" activities={recentActivity} />
                    </div>
                </section>

                <section className="bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-sm">
                    <DashboardTable 
                        title="Top 5 Longest Open CRs"
                        columns={tableColumns}
                        data={longestOpenTickets}
                    />
                </section>
            </div>
        </div>
    );
};

export default Dashboard;