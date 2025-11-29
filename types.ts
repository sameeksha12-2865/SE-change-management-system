
export enum UserRole {
  REQUESTER = 'REQUESTER',
  ENGINEER = 'ENGINEER',
  MANAGER = 'MANAGER',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
}

export enum ChangeRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED',
  CLOSED = 'CLOSED',
}

export enum ChangeRequestPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum ChangeRequestType {
  BUG_FIX = 'BUG_FIX',
  FEATURE_REQUEST = 'FEATURE_REQUEST',
  INFRASTRUCTURE = 'INFRASTRUCTURE',
  DOCUMENTATION = 'DOCUMENTATION',
}

export interface Comment {
  id: string;
  user: User;
  content: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadedBy: User;
  uploadedAt: string;
}

export interface ChangeRequest {
  id: string;
  title: string;
  description: string;
  status: ChangeRequestStatus;
  priority: ChangeRequestPriority;
  type: ChangeRequestType;
  reporter: User;
  assignee?: User;
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
  attachments: Attachment[];
}

export enum NotificationType {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
  ASSIGNMENT = 'ASSIGNMENT',
}

export interface Notification {
  id: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  isToast: boolean;
}
