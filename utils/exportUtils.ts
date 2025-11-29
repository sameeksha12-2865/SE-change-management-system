import { ChangeRequest, User } from '../types';

export interface ExportOptions {
  format: 'csv' | 'pdf';
  includeComments?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
}

// Convert change requests to CSV format
export const exportToCSV = (changeRequests: ChangeRequest[], options: ExportOptions): string => {
  const headers = [
    'ID',
    'Title', 
    'Description',
    'Status',
    'Priority',
    'Type',
    'Reporter',
    'Assignee',
    'Created At',
    'Updated At'
  ];

  if (options.includeComments) {
    headers.push('Comments Count', 'Latest Comment');
  }

  const csvContent = [
    headers.join(','),
    ...changeRequests.map(cr => {
      const row = [
        `"${cr.id}"`,
        `"${cr.title.replace(/"/g, '""')}"`,
        `"${cr.description.replace(/"/g, '""')}"`,
        `"${cr.status}"`,
        `"${cr.priority}"`,
        `"${cr.type}"`,
        `"${cr.reporter.name}"`,
        `"${cr.assignee?.name || 'Unassigned'}"`,
        `"${cr.createdAt}"`,
        `"${cr.updatedAt}"`
      ];

      if (options.includeComments) {
        row.push(
          `"${cr.comments.length}"`,
          `"${cr.comments.length > 0 ? cr.comments[cr.comments.length - 1].content.replace(/"/g, '""') : 'No comments'}"`
        );
      }

      return row.join(',');
    })
  ].join('\n');

  return csvContent;
};

// Generate PDF content (HTML that can be converted to PDF)
export const generatePDFContent = (changeRequests: ChangeRequest[], options: ExportOptions): string => {
  const currentDate = new Date().toLocaleDateString();
  
  return `
<!DOCTYPE html>
<html>
<head>
    <title>Change Requests Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .meta { color: #666; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; }
        .status-pending { color: #f59e0b; }
        .status-approved { color: #10b981; }
        .status-rejected { color: #ef4444; }
        .priority-high { color: #ef4444; font-weight: bold; }
        .priority-critical { color: #dc2626; font-weight: bold; }
        .summary { margin-top: 30px; padding: 15px; background-color: #f9f9f9; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Change Requests Report</h1>
        <div class="meta">Generated on: ${currentDate}</div>
        <div class="meta">Total Records: ${changeRequests.length}</div>
    </div>

    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Type</th>
                <th>Reporter</th>
                <th>Assignee</th>
                <th>Created</th>
            </tr>
        </thead>
        <tbody>
            ${changeRequests.map(cr => `
                <tr>
                    <td>${cr.id}</td>
                    <td>${cr.title}</td>
                    <td class="status-${cr.status.toLowerCase()}">${cr.status}</td>
                    <td class="priority-${cr.priority.toLowerCase()}">${cr.priority}</td>
                    <td>${cr.type}</td>
                    <td>${cr.reporter.name}</td>
                    <td>${cr.assignee?.name || 'Unassigned'}</td>
                    <td>${new Date(cr.createdAt).toLocaleDateString()}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>

    <div class="summary">
        <h3>Summary</h3>
        <p><strong>Status Distribution:</strong></p>
        <ul>
            ${Object.entries(
              changeRequests.reduce((acc, cr) => {
                acc[cr.status] = (acc[cr.status] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            ).map(([status, count]) => `<li>${status}: ${count}</li>`).join('')}
        </ul>
        
        <p><strong>Priority Distribution:</strong></p>
        <ul>
            ${Object.entries(
              changeRequests.reduce((acc, cr) => {
                acc[cr.priority] = (acc[cr.priority] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            ).map(([priority, count]) => `<li>${priority}: ${count}</li>`).join('')}
        </ul>
    </div>
</body>
</html>
  `;
};

// Download file utility
export const downloadFile = (content: string, filename: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Main export function
export const exportChangeRequests = (
  changeRequests: ChangeRequest[], 
  options: ExportOptions
): void => {
  const timestamp = new Date().toISOString().split('T')[0];
  
  if (options.format === 'csv') {
    const csvContent = exportToCSV(changeRequests, options);
    downloadFile(csvContent, `change-requests-${timestamp}.csv`, 'text/csv');
  } else if (options.format === 'pdf') {
    const htmlContent = generatePDFContent(changeRequests, options);
    // For PDF, we'll download as HTML that can be printed to PDF
    downloadFile(htmlContent, `change-requests-${timestamp}.html`, 'text/html');
  }
};
