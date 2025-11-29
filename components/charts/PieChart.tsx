
import React from 'react';

interface PieChartData {
    label: string;
    value: number;
    color: string;
}

interface PieChartProps {
    data: PieChartData[];
    title: string;
}

const PieChart: React.FC<PieChartProps> = ({ data, title }) => {
    const total = data.reduce((acc, d) => acc + d.value, 0);
    const radius = 80;
    const innerRadius = 50;
    const circumference = 2 * Math.PI * radius;
    let accumulatedPercentage = 0;

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">{title}</h3>
            {data.length > 0 ? (
                <div className="flex items-center justify-around flex-wrap">
                    <div className="relative">
                        <svg width="200" height="200" viewBox="-100 -100 200 200" style={{ transform: 'rotate(-90deg)' }}>
                            {data.map((d) => {
                                const percentage = total > 0 ? d.value / total : 0;
                                const arcLength = percentage * (2 * Math.PI * radius);

                                const pathData = `
                                    M ${radius * Math.cos(accumulatedPercentage * 2 * Math.PI)} ${radius * Math.sin(accumulatedPercentage * 2 * Math.PI)}
                                    A ${radius} ${radius} 0 ${percentage > 0.5 ? 1 : 0} 1 ${radius * Math.cos((accumulatedPercentage + percentage) * 2 * Math.PI)} ${radius * Math.sin((accumulatedPercentage + percentage) * 2 * Math.PI)}
                                    L ${innerRadius * Math.cos((accumulatedPercentage + percentage) * 2 * Math.PI)} ${innerRadius * Math.sin((accumulatedPercentage + percentage) * 2 * Math.PI)}
                                    A ${innerRadius} ${innerRadius} 0 ${percentage > 0.5 ? 1 : 0} 0 ${innerRadius * Math.cos(accumulatedPercentage * 2 * Math.PI)} ${innerRadius * Math.sin(accumulatedPercentage * 2 * Math.PI)}
                                    Z
                                `;
                                
                                accumulatedPercentage += percentage;

                                return <path key={d.label} d={pathData} fill={d.color} />;
                            })}
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center flex-col">
                            <span className="text-2xl font-bold text-gray-800 dark:text-gray-100">{total}</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">Total</span>
                        </div>
                    </div>
                    <div className="space-y-2">
                        {data.map((d) => (
                            <div key={d.label} className="flex items-center text-sm">
                                <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: d.color }}></span>
                                <span className="text-gray-700 dark:text-gray-300 capitalize">{d.label.toLowerCase()}</span>
                                <span className="ml-auto font-semibold text-gray-800 dark:text-gray-100">{d.value} ({total > 0 ? ((d.value / total) * 100).toFixed(0) : 0}%)</span>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                    No data to display.
                </div>
            )}
        </div>
    );
};

export default React.memo(PieChart);
