import React, { useState, useEffect } from 'react';
import { ExclamationCircleIcon, XMarkIcon } from './Icons';

interface HealthCheckResult {
  check: string;
  status: 'ok' | 'error';
  message: string;
}

// runHealthChecks performs basic environment diagnostics like storage and connectivity
const runHealthChecks = (): HealthCheckResult[] => {
  const results: HealthCheckResult[] = [];

  // ✅ Check for localStorage availability and functionality
  try {
    const testKey = 'cms-health-check';
    localStorage.setItem(testKey, testKey);
    localStorage.removeItem(testKey);
    results.push({ check: 'Local Storage', status: 'ok', message: 'Local storage is available and working.' });
  } catch (e) {
    results.push({ check: 'Local Storage', status: 'error', message: 'Local storage is disabled or unavailable. The application relies on it to save data and may not function correctly.' });
  }

  // 🌐 Check for online/offline browser status
  if (!navigator.onLine) {
    results.push({ check: 'Connectivity', status: 'error', message: 'Your browser is offline. This may prevent dynamic content or resources from loading.' });
  } else {
    results.push({ check: 'Connectivity', status: 'ok', message: 'Browser reports an online status.' });
  }

  return results;
};

// SystemHealthCheck shows a dismissible UI alert if any configuration issues are found
const SystemHealthCheck: React.FC = () => {
  const [issues, setIssues] = useState<HealthCheckResult[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  // Run checks once on mount and display alert only if errors are found
  useEffect(() => {
    const results = runHealthChecks();
    const foundIssues = results.filter(r => r.status === 'error');
    if (foundIssues.length > 0) {
      setIssues(foundIssues);
      setIsVisible(true);
    }
  }, []);

  // Return nothing if no issues detected or alert is dismissed
  if (!isVisible || issues.length === 0) {
    return null;
  }

  return (
    // ⚠️ Alert box UI for displaying detected configuration issues
    <div className="fixed bottom-5 right-5 max-w-md w-full bg-yellow-50 dark:bg-yellow-900/50 border-l-4 border-yellow-400 text-yellow-700 dark:text-yellow-200 p-4 rounded-lg shadow-lg z-[200] animate-fade-in-right" role="alert">
      <div className="flex">
        <div className="flex-shrink-0">
          <ExclamationCircleIcon className="h-5 w-5 text-yellow-400" aria-hidden="true" />
        </div>
        <div className="ml-3 flex-1">
          <p className="text-sm font-bold">Potential Configuration Issues Detected</p>
          <ul className="mt-2 list-disc list-inside text-sm space-y-1">
            {issues.map(issue => (
              <li key={issue.check}>{issue.message}</li>
            ))}
          </ul>
        </div>
        <div className="ml-auto pl-3">
          <div className="-mx-1.5 -my-1.5">
            <button
              type="button"
              onClick={() => setIsVisible(false)}
              className="inline-flex bg-yellow-50 dark:bg-yellow-900/0 rounded-md p-1.5 text-yellow-500 dark:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-yellow-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-yellow-50 dark:focus:ring-offset-yellow-900 focus:ring-yellow-600 dark:focus:ring-yellow-500"
              aria-label="Dismiss"
            >
              <span className="sr-only">Dismiss</span>
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemHealthCheck;
