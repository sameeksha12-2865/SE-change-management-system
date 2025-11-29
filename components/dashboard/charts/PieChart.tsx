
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
    if (!data) {
        return <div>Loading...</div>;
    }
    const total = data.reduce((acc, d) => acc + d.value, 0);
    const radius = 80;
    const innerRadius = 50;
    
    const getCoordinatesForPercent = (percent: number, r: number) => {
        const x = Math.cos(2 * Math.PI * percent) * r;
        const y = Math.sin(2 * Math.PI * percent) * r;
        return [x, y];
    };

    let accumulatedPercentage = 0;

    return (
        <div className="flex justify-center px-6 py-6">
            <div className="space-y-6 w-full max-w-3xl">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 text-center">{title}</h3>
                {data.length > 0 ? (
                    <div className="flex flex-col items-center gap-8">
                        <div className="relative">
                            <svg width="220" height="220" viewBox="-110 -110 220 220" style={{ transform: 'rotate(-90deg)' }}>
                                {data.map((d) => {
                                    let percentage = total > 0 ? d.value / total : 0;
                                    
                                    // Fix for 100% slice bug in SVG arc rendering
                                    if (percentage >= 1) {
                                        percentage = 0.99999;
                                    }

                                    const [startX, startY] = getCoordinatesForPercent(accumulatedPercentage, radius);
                                    const [startInnerX, startInnerY] = getCoordinatesForPercent(accumulatedPercentage, innerRadius);
                                    accumulatedPercentage += percentage;
                                    const [endX, endY] = getCoordinatesForPercent(accumulatedPercentage, radius);
                                    const [endInnerX, endInnerY] = getCoordinatesForPercent(accumulatedPercentage, innerRadius);

                                    const largeArcFlag = percentage > 0.5 ? 1 : 0;

                                    const pathData = [
                                        `M ${startX} ${startY}`,
                                        `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                                        `L ${endInnerX} ${endInnerY}`,
                                        `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${startInnerX} ${startInnerY}`,
                                        'Z',
                                    ].join(' ');

                                    return <path key={d.label} d={pathData} fill={d.color} />;
                                })}
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                                <span className="text-3xl font-bold text-gray-800 dark:text-gray-100">{total}</span>
                                <span className="text-sm text-gray-500 dark:text-gray-400">Total</span>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 w-full max-w-md">
                            {data.map((d) => (
                                <div key={d.label} className="flex items-center justify-center gap-2 text-sm">
                                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></span>
                                    <span className="text-gray-700 dark:text-gray-300 capitalize">{d.label.toLowerCase()}</span>
                                    <span className="font-semibold text-gray-800 dark:text-gray-100">{d.value} ({total > 0 ? ((d.value / total) * 100).toFixed(0) : 0}%)</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-56 text-gray-500 dark:text-gray-400 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                        No data to display.
                    </div>
                )}
            </div>
        </div>
    );
};

export default React.memo(PieChart);