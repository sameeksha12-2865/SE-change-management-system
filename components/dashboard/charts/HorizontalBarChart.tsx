
import React from 'react';

interface HorizontalBarChartData {
    label: string;
    value: number;
    color?: string;
}

interface HorizontalBarChartProps {
    data: HorizontalBarChartData[];
    title: string;
}

const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({ data, title }) => {
    if (!data) {
        return <div>Loading...</div>;
    }

    if (data.length === 0) {
        return (
            <div className="flex justify-center px-6 py-6">
                <div className="space-y-6 w-full max-w-3xl">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 text-center">{title}</h3>
                    <div className="flex items-center justify-center h-48 text-gray-500 dark:text-gray-400 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                        No data to display.
                    </div>
                </div>
            </div>
        );
    }

    const maxValue = Math.max(...data.map(d => d.value), 0);
    const chartPadding = 32;
    const barHeight = 24;
    const barGap = 28;
    const labelColumnWidth = 110;
    const chartWidth = 520;
    const chartHeight = data.length * (barHeight + barGap) + chartPadding;

    return (
        <div className="flex justify-center px-6 py-6">
            <div className="space-y-6 w-full max-w-3xl">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 text-center">{title}</h3>
                <svg
                    viewBox={`0 0 ${chartWidth + labelColumnWidth + chartPadding} ${chartHeight}`}
                    className="w-full"
                >
                    {data.map((d, index) => {
                        const y = chartPadding / 2 + index * (barHeight + barGap);
                        const barWidth = maxValue > 0 ? (d.value / maxValue) * chartWidth : 0;
                        const visualWidth = barWidth > 0 ? barWidth : 8;
                        const valueX = Math.min(labelColumnWidth + chartWidth - 16, labelColumnWidth + visualWidth + 16);

                        return (
                            <g key={d.label} transform={`translate(0, ${y})`}>
                                <text
                                    x={labelColumnWidth - 12}
                                    y={barHeight / 2}
                                    textAnchor="end"
                                    alignmentBaseline="middle"
                                    className="text-sm font-medium fill-current text-gray-600 dark:text-gray-300"
                                >
                                    {d.label}
                                </text>
                                <rect
                                    x={labelColumnWidth}
                                    y={0}
                                    width={chartWidth}
                                    height={barHeight}
                                    fill="rgba(148, 163, 184, 0.12)"
                                    rx={6}
                                    ry={6}
                                />
                                <rect
                                    x={labelColumnWidth}
                                    y={0}
                                    width={visualWidth}
                                    height={barHeight}
                                    fill={d.color || '#8B5CF6'}
                                    rx={6}
                                    ry={6}
                                    className="transition-all duration-300 ease-out"
                                />
                                <text
                                    x={valueX}
                                    y={barHeight / 2}
                                    alignmentBaseline="middle"
                                    className="text-sm font-semibold fill-current text-gray-800 dark:text-gray-100"
                                >
                                    {d.value}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>
        </div>
    );
};

export default React.memo(HorizontalBarChart);
