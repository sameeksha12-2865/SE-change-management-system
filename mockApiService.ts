import { User, ChangeRequest, UserRole, ChangeRequestStatus, ChangeRequestPriority, ChangeRequestType } from '../types';

export const mockUsers: User[] = [
  { id: 'user-1', name: 'Alice (Requester)', email: 'alice@example.com', role: UserRole.REQUESTER, avatarUrl: 'https://picsum.photos/seed/alice/40/40' },
  { id: 'user-2', name: 'Bob (Engineer)', email: 'bob@example.com', role: UserRole.ENGINEER, avatarUrl: 'https://picsum.photos/seed/bob/40/40' },
  { id: 'user-3', name: 'Charlie (Manager)', email: 'charlie@example.com', role: UserRole.MANAGER, avatarUrl: 'https://picsum.photos/seed/charlie/40/40' },
  { id: 'user-4', name: 'Diana (Engineer)', email: 'diana@example.com', role: UserRole.ENGINEER, avatarUrl: 'https://picsum.photos/seed/diana/40/40' },
];

const STORAGE_KEY = 'cms_change_requests';

const seedData: ChangeRequest[] = [
  {
    id: 'CR-1001',
    title: 'Update User Authentication Flow',
    description: 'The current user authentication flow needs to be updated to support OAuth 2.0. This involves changes to the login page, backend services, and database schema. A detailed plan will be attached.',
    status: ChangeRequestStatus.IN_PROGRESS,
    priority: ChangeRequestPriority.HIGH,
    type: ChangeRequestType.FEATURE_REQUEST,
    reporter: mockUsers[0],
    assignee: mockUsers[1],
    createdAt: '2023-10-26T10:00:00Z',
    updatedAt: '2023-10-27T14:30:00Z',
    comments: [
      { id: 'comment-1', user: mockUsers[2], content: 'Approved. Bob, please start working on this ASAP.', createdAt: '2023-10-26T11:00:00Z' },
      { id: 'comment-2', user: mockUsers[1], content: 'I have started the initial setup. Will provide updates by EOD.', createdAt: '2023-10-27T09:00:00Z' },
    ],
    attachments: [
      { id: 'attach-1', fileName: 'auth-flow-diagram.pdf', fileUrl: '#', uploadedBy: mockUsers[0], uploadedAt: '2023-10-26T10:05:00Z' }
    ],
  },
  {
    id: 'CR-1002',
    title: 'Fix Database Connection Leak',
    description: 'We are observing a connection leak in the production database under high load. This is causing intermittent service failures. The issue needs to be investigated and patched immediately.',
    status: ChangeRequestStatus.COMPLETED,
    priority: ChangeRequestPriority.CRITICAL,
    type: ChangeRequestType.BUG_FIX,
    reporter: mockUsers[1],
    assignee: mockUsers[3],
    createdAt: '2023-10-25T15:00:00Z',
    updatedAt: '2023-10-26T18:00:00Z',
    comments: [
        { id: 'comment-3', user: mockUsers[3], content: 'Patch deployed and monitored. The issue is resolved.', createdAt: '2023-10-26T17:45:00Z' }
    ],
    attachments: [],
  },
  {
    id: 'CR-1003',
    title: 'Migrate CI/CD to new Jenkins Server',
    description: 'The old CI/CD server is being decommissioned. All build and deployment pipelines need to be migrated to the new Jenkins instance.',
    status: ChangeRequestStatus.APPROVED,
    priority: ChangeRequestPriority.MEDIUM,
    type: ChangeRequestType.INFRASTRUCTURE,
    reporter: mockUsers[2],
    assignee: mockUsers[3],
    createdAt: '2023-10-27T11:00:00Z',
    updatedAt: '2023-10-27T11:00:00Z',
    comments: [],
    attachments: [],
  },
  {
    id: 'CR-1004',
    title: 'Update Third-Party API Client',
    description: 'The external payment gateway API is being deprecated. We need to update our client library to use their new V3 API.',
    status: ChangeRequestStatus.PENDING,
    priority: ChangeRequestPriority.HIGH,
    type: ChangeRequestType.FEATURE_REQUEST,
    reporter: mockUsers[0],
    createdAt: '2023-10-28T09:20:00Z',
    updatedAt: '2023-10-28T09:20:00Z',
    comments: [],
    attachments: [],
  },
  {
    id: 'CR-1005',
    title: 'Add User Guide for New Feature',
    description: 'Documentation is needed for the recently released reporting module. This should be added to our public-facing knowledge base.',
    status: ChangeRequestStatus.REJECTED,
    priority: ChangeRequestPriority.LOW,
    type: ChangeRequestType.DOCUMENTATION,
    reporter: mockUsers[0],
    assignee: mockUsers[1],
    createdAt: '2023-10-24T13:00:00Z',
    updatedAt: '2023-10-25T10:00:00Z',
    comments: [
      { id: 'comment-4', user: mockUsers[2], content: 'Rejecting this. This is out of scope for the engineering team. Please route to the technical writing team.', createdAt: '2023-10-25T10:00:00Z' }
    ],
    attachments: [],
  }
];

export const getChangeRequests = (): ChangeRequest[] => {
    try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        if (storedData) {
            return JSON.parse(storedData);
        }
    } catch (error) {
        console.error("Failed to parse data from localStorage", error);
    }
    
    // If no stored data, seed it
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return seedData;
};

export const saveChangeRequests = (requests: ChangeRequest[]) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch (error) {
        console.error("Failed to save data to localStorage", error);
    }
};