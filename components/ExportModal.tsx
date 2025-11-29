import React, { useState } from 'react';
import { ChangeRequest } from '../types';
import { exportChangeRequests, ExportOptions } from '../utils/exportUtils';
import Modal from './Modal';
import { DocumentArrowDownIcon, DocumentTextIcon } from './Icons';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  changeRequests: ChangeRequest[];
}

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, changeRequests }) => {
  const [format, setFormat] = useState<'csv' | 'pdf'>('csv');
  const [includeComments, setIncludeComments] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      // Filter by date range if specified
      let filteredRequests = changeRequests;
      if (dateRange.start && dateRange.end) {
        const startDate = new Date(dateRange.start);
        const endDate = new Date(dateRange.end);
        filteredRequests = changeRequests.filter(cr => {
          const crDate = new Date(cr.createdAt);
          return crDate >= startDate && crDate <= endDate;
        });
      }

      const options: ExportOptions = {
        format,
        includeComments,
        ...(dateRange.start && dateRange.end && { dateRange })
      };

      exportChangeRequests(filteredRequests, options);
      
      // Close modal after successful export
      setTimeout(() => {
        onClose();
        setIsExporting(false);
      }, 1000);
      
    } catch (error) {
      console.error('Export failed:', error);
      setIsExporting(false);
    }
  };

  const modalFooter = (
    <>
      <button
        type="button"
        onClick={onClose}
        disabled={isExporting}
        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={handleExport}
        disabled={isExporting}
        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
      >
        {isExporting ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            Exporting...
          </>
        ) : (
          <>
            <DocumentArrowDownIcon className="h-4 w-4" />
            Export {format.toUpperCase()}
          </>
        )}
      </button>
    </>
  );

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Change Requests" footer={modalFooter}>
      <div className="space-y-6">
        {/* Format Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Export Format
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormat('csv')}
              className={`p-4 border-2 rounded-lg flex items-center gap-3 transition-colors ${
                format === 'csv'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
            >
              <DocumentTextIcon className="h-6 w-6 text-green-600" />
              <div className="text-left">
                <div className="font-medium text-gray-900 dark:text-gray-100">CSV</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Spreadsheet format</div>
              </div>
            </button>
            
            <button
              type="button"
              onClick={() => setFormat('pdf')}
              className={`p-4 border-2 rounded-lg flex items-center gap-3 transition-colors ${
                format === 'pdf'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
              }`}
            >
              <DocumentArrowDownIcon className="h-6 w-6 text-red-600" />
              <div className="text-left">
                <div className="font-medium text-gray-900 dark:text-gray-100">PDF</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Printable report</div>
              </div>
            </button>
          </div>
        </div>

        {/* Options */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Export Options
          </label>
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={includeComments}
                onChange={(e) => setIncludeComments(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Include comments data
              </span>
            </label>
          </div>
        </div>

        {/* Date Range Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Date Range (Optional)
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">From</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">To</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <strong>Export Summary:</strong>
            <ul className="mt-2 space-y-1">
              <li>• Total records: {changeRequests.length}</li>
              <li>• Format: {format.toUpperCase()}</li>
              <li>• Comments: {includeComments ? 'Included' : 'Not included'}</li>
              {dateRange.start && dateRange.end && (
                <li>• Date range: {dateRange.start} to {dateRange.end}</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ExportModal;
