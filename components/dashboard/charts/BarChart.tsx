
import React from 'react';

interface BarChartData {
    label: string;
    value: number;
    color?: string;
}

interface BarChartProps {
    data: BarChartData[];
    title: string;
}

const BarChart: React.FC<BarChartProps> = ({ data, title }) => {
    if (!data) {
        return <div>Loading...</div>;
    }
    const maxValue = Math.max(...data.map(d => d.value), 0);
    const chartHeight = 200;
    const barWidth = 30;
    const barMargin = 15;
    const chartWidth = data.length * (barWidth + barMargin);

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">{title}</h3>
            {data.length > 0 ? (
                <div className="overflow-x-auto">
                    <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`} className="min-w-full">
                        <g>
                            {data.map((d, i) => {
                                const barHeight = maxValue > 0 ? (d.value / maxValue) * chartHeight : 0;
                                const x = i * (barWidth + barMargin);
                                const y = chartHeight - barHeight;
                                return (
                                    <g key={d.label} className="transition-all duration-300 ease-in-out">
                                        <rect
                                            x={x}
                                            y={y}
                                            width={barWidth}
                                            height={barHeight}
                                            fill={d.color || '#3B82F6'}
                                            rx="4"
                                            ry="4"
                                        />
                                        <text
                                            x={x + barWidth / 2}
                                            y={y - 5}
                                            textAnchor="middle"
                                            className="text-xs font-bold fill-current text-gray-800 dark:text-gray-200"
                                        >
                                            {d.value}
                                        </text>
                                        <text
                                            x={x + barWidth / 2}
                                            y={chartHeight + 20}
                                            textAnchor="middle"
                                            className="text-xs fill-current text-gray-500 dark:text-gray-400"
                                        >
                                            {d.label}
                                        </text>
                                    </g>
                                );
                            })}
                        </g>
                    </svg>
                </div>
            ) : (
                <div className="flex items-center justify-center h-56 text-gray-500 dark:text-gray-400">
                    No data to display.
                </div>
            )}
        </div>
    );
};

export default React.memo(BarChart);
