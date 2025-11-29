import { User } from '../types';

export enum AuditEventType {
  // Change Request Events
  CR_CREATED = 'CR_CREATED',
  CR_UPDATED = 'CR_UPDATED',
  CR_STATUS_CHANGED = 'CR_STATUS_CHANGED',
  CR_ASSIGNED = 'CR_ASSIGNED',
  CR_COMMENT_ADDED = 'CR_COMMENT_ADDED',
  CR_ATTACHMENT_ADDED = 'CR_ATTACHMENT_ADDED',
  
  // Authentication Events
  USER_LOGIN = 'USER_LOGIN',
  USER_LOGOUT = 'USER_LOGOUT',
  LOGIN_FAILED = 'LOGIN_FAILED',
  
  // System Events
  EXPORT_GENERATED = 'EXPORT_GENERATED',
  BULK_OPERATION = 'BULK_OPERATION',
  
  // Security Events
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  PERMISSION_DENIED = 'PERMISSION_DENIED'
}

export enum AuditSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface AuditLogEntry {
  readonly id: string;
  readonly timestamp: string;
  readonly eventType: AuditEventType;
  readonly severity: AuditSeverity;
  readonly userId: string;
  readonly userEmail: string;
  readonly userRole: string;
  readonly resourceId?: string;
  readonly resourceType?: string;
  readonly action: string;
  readonly details: Record<string, any>;
  readonly ipAddress?: string;
  readonly userAgent?: string;
  readonly sessionId?: string;
  readonly previousValues?: Record<string, any>;
  readonly newValues?: Record<string, any>;
  readonly checksum: string; // For integrity verification
}

export interface AuditLogFilter {
  startDate?: string;
  endDate?: string;
  eventTypes?: AuditEventType[];
  userIds?: string[];
  severity?: AuditSeverity[];
  resourceId?: string;
  resourceType?: string;
}

export interface AuditLogSummary {
  totalEntries: number;
  dateRange: {
    start: string;
    end: string;
  };
  eventTypeCounts: Record<AuditEventType, number>;
  severityCounts: Record<AuditSeverity, number>;
  topUsers: Array<{
    userId: string;
    userName: string;
    eventCount: number;
  }>;
}
