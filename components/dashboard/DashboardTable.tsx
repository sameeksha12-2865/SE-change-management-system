import React from 'react';

interface Column {
    header: string;
    accessor: string;
}

interface DashboardTableProps {
    title: string;
    columns: Column[];
    data: Record<string, any>[];
}

const DashboardTable: React.FC<DashboardTableProps> = ({ title, columns, data }) => {
    return (
        <div className="flex justify-center px-6 py-6">
            <div className="w-full max-w-4xl space-y-6">
                {/* Table title and responsive container */}
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 text-center">{title}</h3>
                <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700/80">
                            <tr>
                                {columns.map(col => (
                                    <th key={col.accessor} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                        {col.header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {/* Render table rows if data exists, else show fallback message */}
                            {data.length > 0 ? data.map((row, rowIndex) => (
                                <tr key={rowIndex} className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                                    {columns.map(col => (
                                        <td key={col.accessor} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                            {row[col.accessor]}
                                        </td>
                                    ))}
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={columns.length} className="text-center py-12 text-gray-500 dark:text-gray-400">
                                        No data available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default React.memo(DashboardTable);
