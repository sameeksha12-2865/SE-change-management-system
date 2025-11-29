
import React from 'react';

interface Dataset {
    label: string;
    data: number[];
    color: string;
}

interface LineChartData {
    labels: string[];
    datasets: Dataset[];
}

interface LineChartProps {
    data: LineChartData;
    title: string;
}

const LineChart: React.FC<LineChartProps> = ({ data, title }) => {
    const { labels, datasets } = data;
    const chartHeight = 250;
    const chartWidth = 600;
    const padding = 40;

    const allDataPoints = datasets.flatMap(d => d.data);
    const maxValue = Math.max(...allDataPoints, 0);
    const yAxisLabels = Array.from({ length: 5 }, (_, i) => Math.round(i * (maxValue / 4)));

    const getX = (index: number) => padding + (index / (labels.length - 1)) * (chartWidth - 2 * padding);
    const getY = (value: number) => chartHeight - padding - (value / maxValue) * (chartHeight - 2 * padding);

    return (
        <div className="flex justify-center px-6 py-6">
            <div className="space-y-6 w-full max-w-3xl">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 text-center">{title}</h3>
                {labels.length > 0 ? (
                    <div className="flex flex-col items-center gap-6">
                        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full">
                            {/* Y-Axis Grid Lines and Labels */}
                            {yAxisLabels.map(label => (
                                <g key={label}>
                                    <line
                                        x1={padding} y1={getY(label)}
                                        x2={chartWidth - padding} y2={getY(label)}
                                        className="stroke-current text-gray-200 dark:text-gray-700"
                                        strokeDasharray="2,2"
                                    />
                                    <text
                                        x={padding - 10} y={getY(label) + 5}
                                        textAnchor="end"
                                        className="text-xs fill-current text-gray-500 dark:text-gray-400"
                                    >
                                        {label}
                                    </text>
                                </g>
                            ))}
                            {/* X-Axis Labels */}
                            {labels.map((label, i) => (
                                i % Math.ceil(labels.length / 10) === 0 ? (
                                    <text
                                        key={label}
                                        x={getX(i)} y={chartHeight - padding + 20}
                                        textAnchor="middle"
                                        className="text-xs fill-current text-gray-500 dark:text-gray-400"
                                    >
                                        {label}
                                    </text>
                                ) : null
                            ))}

                            {/* Data Lines */}
                            {datasets.map(dataset => (
                                <polyline
                                    key={dataset.label}
                                    fill="none"
                                    stroke={dataset.color}
                                    strokeWidth="2"
                                    points={dataset.data.map((d, i) => `${getX(i)},${getY(d)}`).join(' ')}
                                />
                            ))}
                        </svg>
                        <div className="flex justify-center flex-wrap gap-4 text-sm">
                            {datasets.map(d => (
                                <div key={d.label} className="flex items-center">
                                    <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: d.color }}></span>
                                    <span className="text-gray-700 dark:text-gray-200">{d.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-56 text-gray-500 dark:text-gray-400">
                        No data to display.
                    </div>
                )}
            </div>
        </div>
    );
};

export default React.memo(LineChart);
