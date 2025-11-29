
import React, { useEffect, useRef, useState } from 'react';
import { ChangeRequestPriority } from '../../types';

interface DashboardFiltersProps {
    timeRange: number;
    setTimeRange: (days: number) => void;
    selectedPriorities: ChangeRequestPriority[];
    setSelectedPriorities: (priorities: ChangeRequestPriority[]) => void;
}

const timeOptions = [
    { label: 'Last 7 Days', value: 7 },
    { label: 'Last 30 Days', value: 30 },
    { label: 'Last 90 Days', value: 90 },
];

const priorityOptions = Object.values(ChangeRequestPriority);

const DashboardFilters: React.FC<DashboardFiltersProps> = ({ timeRange, setTimeRange, selectedPriorities, setSelectedPriorities }) => {
    const [isPriorityOpen, setIsPriorityOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsPriorityOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const togglePriority = (priority: ChangeRequestPriority) => {
        const exists = selectedPriorities.includes(priority);
        if (exists) {
            setSelectedPriorities(selectedPriorities.filter(p => p !== priority));
        } else {
            setSelectedPriorities([...selectedPriorities, priority]);
        }
    };

    const selectedLabel = selectedPriorities.length
        ? selectedPriorities.join(', ')
        : 'All priorities';

    return (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 items-end w-full max-w-xl">
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Time Range</label>
                <select
                    value={timeRange}
                    onChange={e => setTimeRange(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    {timeOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Priorities</label>
                <div className="relative" ref={dropdownRef}>
                    <button
                        type="button"
                        onClick={() => setIsPriorityOpen(prev => !prev)}
                        className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-sm text-left focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between gap-2"
                    >
                        <span className="truncate text-gray-700 dark:text-gray-200">{selectedLabel}</span>
                        <span className="text-gray-400">▾</span>
                    </button>
                    {isPriorityOpen && (
                        <div className="absolute z-20 mt-2 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-56 overflow-y-auto">
                            <button
                                type="button"
                                onClick={() => setSelectedPriorities([])}
                                className="w-full text-left px-3 py-2 text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700/60"
                            >
                                Clear selection
                            </button>
                            {priorityOptions.map(p => {
                                const checked = selectedPriorities.includes(p);
                                return (
                                    <label
                                        key={p}
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => togglePriority(p)}
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                        <span>{p}</span>
                                    </label>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardFilters;
