import { AuditLogEntry, AuditEventType, AuditSeverity, AuditLogFilter, AuditLogSummary } from '../types/auditTypes';
import { User } from '../types';

// Simple hash function for checksum generation
const generateChecksum = (data: string): string => {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(16);
};

// Generate unique ID for audit entries
const generateAuditId = (): string => {
  return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// In-memory audit log storage (in production, this would be a secure database)
let auditLogs: AuditLogEntry[] = [];

// Session tracking for audit context
let currentSession: {
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
} = {};

export const setAuditContext = (context: {
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
}) => {
  currentSession = { ...currentSession, ...context };
};

export const logAuditEvent = (
  eventType: AuditEventType,
  action: string,
  user: User,
  details: Record<string, any> = {},
  options: {
    resourceId?: string;
    resourceType?: string;
    severity?: AuditSeverity;
    previousValues?: Record<string, any>;
    newValues?: Record<string, any>;
  } = {}
): AuditLogEntry => {
  const timestamp = new Date().toISOString();
  const id = generateAuditId();
  
  // Determine severity based on event type if not provided
  const severity = options.severity || getSeverityForEventType(eventType);
  
  // Generate checksum data first
  const checksumData = JSON.stringify({
    id,
    timestamp,
    eventType,
    userId: user.id,
    action,
    details: {
      ...details,
      timestamp: timestamp,
      eventId: id
    }
  });
  
  const checksum = generateChecksum(checksumData);

  const auditEntry: AuditLogEntry = {
    id,
    timestamp,
    eventType,
    severity,
    userId: user.id,
    userEmail: user.email,
    userRole: user.role,
    resourceId: options.resourceId,
    resourceType: options.resourceType,
    action,
    details: {
      ...details,
      timestamp: timestamp,
      eventId: id
    },
    ipAddress: currentSession.ipAddress || 'unknown',
    userAgent: currentSession.userAgent || 'unknown',
    sessionId: currentSession.sessionId || 'unknown',
    previousValues: options.previousValues,
    newValues: options.newValues,
    checksum
  };
  
  // Store the audit entry (immutable - no modifications allowed after creation)
  auditLogs.push(Object.freeze(auditEntry));
  
  // In production, this would also:
  // 1. Write to secure audit database
  // 2. Send to SIEM system
  // 3. Trigger alerts for critical events
  
  console.log(`[AUDIT] ${eventType}: ${action} by ${user.name} (${user.email})`);
  
  return auditEntry;
};

const getSeverityForEventType = (eventType: AuditEventType): AuditSeverity => {
  const severityMap: Record<AuditEventType, AuditSeverity> = {
    [AuditEventType.CR_CREATED]: AuditSeverity.LOW,
    [AuditEventType.CR_UPDATED]: AuditSeverity.LOW,
    [AuditEventType.CR_STATUS_CHANGED]: AuditSeverity.MEDIUM,
    [AuditEventType.CR_ASSIGNED]: AuditSeverity.LOW,
    [AuditEventType.CR_COMMENT_ADDED]: AuditSeverity.LOW,
    [AuditEventType.CR_ATTACHMENT_ADDED]: AuditSeverity.LOW,
    [AuditEventType.USER_LOGIN]: AuditSeverity.LOW,
    [AuditEventType.USER_LOGOUT]: AuditSeverity.LOW,
    [AuditEventType.LOGIN_FAILED]: AuditSeverity.MEDIUM,
    [AuditEventType.EXPORT_GENERATED]: AuditSeverity.MEDIUM,
    [AuditEventType.BULK_OPERATION]: AuditSeverity.MEDIUM,
    [AuditEventType.UNAUTHORIZED_ACCESS]: AuditSeverity.HIGH,
    [AuditEventType.PERMISSION_DENIED]: AuditSeverity.HIGH
  };
  
  return severityMap[eventType] || AuditSeverity.LOW;
};

export const getAuditLogs = (filter?: AuditLogFilter): AuditLogEntry[] => {
  let filteredLogs = [...auditLogs];
  
  if (!filter) {
    return filteredLogs;
  }
  
  if (filter.startDate) {
    const startDate = new Date(filter.startDate);
    filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) >= startDate);
  }
  
  if (filter.endDate) {
    const endDate = new Date(filter.endDate);
    filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) <= endDate);
  }
  
  if (filter.eventTypes && filter.eventTypes.length > 0) {
    filteredLogs = filteredLogs.filter(log => filter.eventTypes!.includes(log.eventType));
  }
  
  if (filter.userIds && filter.userIds.length > 0) {
    filteredLogs = filteredLogs.filter(log => filter.userIds!.includes(log.userId));
  }
  
  if (filter.severity && filter.severity.length > 0) {
    filteredLogs = filteredLogs.filter(log => filter.severity!.includes(log.severity));
  }
  
  if (filter.resourceId) {
    filteredLogs = filteredLogs.filter(log => log.resourceId === filter.resourceId);
  }
  
  if (filter.resourceType) {
    filteredLogs = filteredLogs.filter(log => log.resourceType === filter.resourceType);
  }
  
  return filteredLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getAuditLogSummary = (filter?: AuditLogFilter): AuditLogSummary => {
  const logs = getAuditLogs(filter);
  
  if (logs.length === 0) {
    return {
      totalEntries: 0,
      dateRange: { start: '', end: '' },
      eventTypeCounts: {} as Record<AuditEventType, number>,
      severityCounts: {} as Record<AuditSeverity, number>,
      topUsers: []
    };
  }
  
  const eventTypeCounts = logs.reduce((acc, log) => {
    acc[log.eventType] = (acc[log.eventType] || 0) + 1;
    return acc;
  }, {} as Record<AuditEventType, number>);
  
  const severityCounts = logs.reduce((acc, log) => {
    acc[log.severity] = (acc[log.severity] || 0) + 1;
    return acc;
  }, {} as Record<AuditSeverity, number>);
  
  const userCounts = logs.reduce((acc, log) => {
    if (!acc[log.userId]) {
      acc[log.userId] = {
        userId: log.userId,
        userName: log.userEmail.split('@')[0], // Simple name extraction
        eventCount: 0
      };
    }
    acc[log.userId].eventCount++;
    return acc;
  }, {} as Record<string, { userId: string; userName: string; eventCount: number }>);
  
  const topUsers = Object.values(userCounts)
    .sort((a, b) => b.eventCount - a.eventCount)
    .slice(0, 10);
  
  return {
    totalEntries: logs.length,
    dateRange: {
      start: logs[logs.length - 1].timestamp,
      end: logs[0].timestamp
    },
    eventTypeCounts,
    severityCounts,
    topUsers
  };
};

export const verifyAuditLogIntegrity = (entry: AuditLogEntry): boolean => {
  const checksumData = JSON.stringify({
    id: entry.id,
    timestamp: entry.timestamp,
    eventType: entry.eventType,
    userId: entry.userId,
    action: entry.action,
    details: entry.details
  });
  
  const expectedChecksum = generateChecksum(checksumData);
  return entry.checksum === expectedChecksum;
};

export const exportAuditLogs = (filter?: AuditLogFilter, format: 'csv' | 'json' = 'csv'): string => {
  const logs = getAuditLogs(filter);
  
  if (format === 'json') {
    return JSON.stringify(logs, null, 2);
  }
  
  // CSV format
  const headers = [
    'ID',
    'Timestamp',
    'Event Type',
    'Severity',
    'User ID',
    'User Email',
    'User Role',
    'Action',
    'Resource ID',
    'Resource Type',
    'IP Address',
    'Session ID',
    'Checksum'
  ];
  
  const csvContent = [
    headers.join(','),
    ...logs.map(log => [
      `"${log.id}"`,
      `"${log.timestamp}"`,
      `"${log.eventType}"`,
      `"${log.severity}"`,
      `"${log.userId}"`,
      `"${log.userEmail}"`,
      `"${log.userRole}"`,
      `"${log.action}"`,
      `"${log.resourceId || ''}"`,
      `"${log.resourceType || ''}"`,
      `"${log.ipAddress || ''}"`,
      `"${log.sessionId || ''}"`,
      `"${log.checksum}"`
    ].join(','))
  ].join('\n');
  
  return csvContent;
};

// Initialize some sample audit logs for demonstration
export const initializeSampleAuditLogs = (users: User[]) => {
  if (auditLogs.length > 0) return; // Already initialized
  
  const sampleUser = users[0];
  if (!sampleUser) return;
  
  // Sample audit entries
  logAuditEvent(
    AuditEventType.USER_LOGIN,
    'User logged into the system',
    sampleUser,
    { loginMethod: 'form', success: true }
  );
  
  logAuditEvent(
    AuditEventType.CR_CREATED,
    'Created new change request',
    sampleUser,
    { title: 'Sample Change Request', priority: 'HIGH' },
    { resourceType: 'ChangeRequest', severity: AuditSeverity.LOW }
  );
};
