import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { User, ChangeRequest, UserRole, ChangeRequestStatus, NotificationType } from './types';
import { getAllUsers, initializeDefaultUsers } from './services/userService';
import { getChangeRequests, saveChangeRequests } from './services/mockApiService';
import Header from './components/Header';
import ChangeRequestList from './components/ChangeRequestList';
import ChangeRequestDetail from './components/ChangeRequestDetail';
import AuthPage from './components/AuthPage';
import { PlusIcon, ChartBarIcon, ListBulletIcon, DocumentArrowDownIcon, ExclamationCircleIcon } from './components/Icons';
import { useNotifications } from './contexts/NotificationContext';
import ToastNotifications from './components/ToastNotifications';
import ConfirmationModal from './components/ConfirmationModal';
import SystemHealthCheck from './components/SystemHealthCheck';
import { logAuditEvent, setAuditContext, initializeSampleAuditLogs } from './services/auditService';
import { AuditEventType } from './types/auditTypes';
import { logout, getCurrentUser } from './services/authService';

const Dashboard = lazy(() => import('./components/Dashboard'));
const CreateChangeRequestModal = lazy(() => import('./components/CreateChangeRequestModal'));
const ExportModal = lazy(() => import('./components/ExportModal'));
const AuditLogViewer = lazy(() => import('./components/AuditLogViewer'));

type View = 'requests' | 'dashboard';

const App: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  
  // Initialize default users on app startup
  React.useEffect(() => {
    initializeDefaultUsers();
    setUsers(getAllUsers());
  }, []);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [selectedCr, setSelectedCr] = useState<ChangeRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isAuditLogViewerOpen, setIsAuditLogViewerOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ChangeRequestStatus | 'ALL'>('ALL');
  const [currentView, setCurrentView] = useState<View>('requests');
  const { addNotification } = useNotifications();

  useEffect(() => {
    const persisted = getCurrentUser();
    if (persisted) {
      setCurrentUser(persisted);
      // RBAC: Redirect users to appropriate default view based on role
      if (persisted.role === UserRole.MANAGER) {
        setCurrentView('dashboard');
      } else {
        setCurrentView('requests');
      }
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      // Initialize audit context and sample logs
      setAuditContext({
        userId: currentUser.id,
        sessionId: `session_${Date.now()}`,
        ipAddress: '127.0.0.1', // In production, get real IP
        userAgent: navigator.userAgent
      });
      
      initializeSampleAuditLogs(users);
      
      setIsLoading(true);
      setTimeout(() => {
        const persistedData = getChangeRequests();

        setChangeRequests(persistedData);
        
        const firstRelevantCr = (() => {
          switch (currentUser.role) {
            case UserRole.REQUESTER:
              return persistedData.find(cr => cr.reporter.id === currentUser.id);
            case UserRole.ENGINEER:
              return persistedData.find(cr => cr.assignee?.id === currentUser.id);
            case UserRole.MANAGER:
              return persistedData[0];
            default:
              return undefined;
          }
        })();

        setSelectedCr(firstRelevantCr ?? null);
        setIsLoading(false);
      }, 500); // Reduced delay for better UX
    }
  }, [currentUser, users]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    
    // Update users list in case a new user was registered
    setUsers(getAllUsers());
    
    // Log the login event
    logAuditEvent(
      AuditEventType.USER_LOGIN,
      'User successfully logged into the system',
      user,
      { 
        loginMethod: 'form',
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      }
    );
    
    // RBAC: Managers get access to dashboard; others stay limited to requests view
    if (user.role === UserRole.MANAGER) {
      setCurrentView('dashboard');
    } else {
      setCurrentView('requests');
    }
  };
  
  const handleRequestLogout = () => {
    setIsLogoutConfirmOpen(true);
  };
  
  const performLogout = () => {
    if (currentUser) {
      // Log the logout event
      logAuditEvent(
        AuditEventType.USER_LOGOUT,
        'User logged out of the system',
        currentUser,
        { 
          sessionDuration: 'unknown', // In production, calculate actual session duration
          timestamp: new Date().toISOString()
        }
      );
    }
    
    logout();
    setCurrentUser(null);
    setChangeRequests([]);
    setSelectedCr(null);
    setCurrentView('requests');
    setIsLogoutConfirmOpen(false);
  };

  const handleSelectCr = (cr: ChangeRequest) => {
    setSelectedCr(cr);
  };

  const handleUpdateRequest = useCallback((updatedCr: ChangeRequest) => {
    setChangeRequests(prevCrs => {
      const newCrs = prevCrs.map(cr => cr.id === updatedCr.id ? updatedCr : cr);
      saveChangeRequests(newCrs);
      return newCrs;
    });

    if (selectedCr && selectedCr.id === updatedCr.id) {
      setSelectedCr(updatedCr);
    }
    addNotification(`Request ${updatedCr.id} updated.`, NotificationType.SUCCESS, { isToast: true });
  }, [selectedCr, addNotification]);

  const handleCreateRequest = (newCrData: Omit<ChangeRequest, 'id' | 'reporter' | 'createdAt' | 'updatedAt' | 'comments' | 'attachments'>) => {
    if (!currentUser) return;
    
    const newCr: ChangeRequest = {
      ...newCrData,
      id: `CR-${Math.floor(1000 + Math.random() * 9000)}`,
      reporter: currentUser,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: [],
      attachments: [],
    };

    // Log the creation event
    logAuditEvent(
      AuditEventType.CR_CREATED,
      'Created new change request',
      currentUser,
      {
        title: newCr.title,
        priority: newCr.priority,
        type: newCr.type,
        assignee: newCr.assignee?.name || 'Unassigned'
      },
      {
        resourceId: newCr.id,
        resourceType: 'ChangeRequest'
      }
    );

    setChangeRequests(prev => {
        const newCrs = [newCr, ...prev];
        saveChangeRequests(newCrs);
        return newCrs;
    });

    setSelectedCr(newCr);
    setIsModalOpen(false);
    addNotification(`Request ${newCr.id} created successfully!`, NotificationType.SUCCESS, { isToast: true });
  };
  
  const filteredChangeRequests = useMemo(() => {
    if (!currentUser) return [];
    
    let filteredCrs = changeRequests;
    
    // Role-based filtering
    switch (currentUser.role) {
      case UserRole.REQUESTER:
        // Clients can only see their own requests
        filteredCrs = filteredCrs.filter(cr => cr.reporter.id === currentUser.id);
        break;
      case UserRole.ENGINEER:
        // Engineers can only see requests assigned to them
        filteredCrs = filteredCrs.filter(cr => cr.assignee?.id === currentUser.id);
        break;
      case UserRole.MANAGER:
        // Managers can see all requests (no additional filtering)
        break;
    }
    
    // Apply status filter
    if (statusFilter !== 'ALL') {
      filteredCrs = filteredCrs.filter(cr => cr.status === statusFilter);
    }
    
    // Apply search filter
    if (searchTerm) {
      filteredCrs = filteredCrs.filter(cr => 
        cr.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        cr.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filteredCrs;
  }, [changeRequests, searchTerm, statusFilter, currentUser]);

  useEffect(() => {
    if (currentView !== 'requests') return;

    if (!selectedCr) {
      if (filteredChangeRequests.length > 0) {
        setSelectedCr(filteredChangeRequests[0]);
      }
      return;
    }

    const selectedExists = filteredChangeRequests.some(cr => cr.id === selectedCr.id);
    if (!selectedExists) {
      setSelectedCr(filteredChangeRequests[0] ?? null);
    }
  }, [filteredChangeRequests, selectedCr, currentView]);

  if (!currentUser) {
    return <AuthPage onLogin={handleLogin} />;
  }
  
  const SuspenseFallback = () => (
      <div className="flex items-center justify-center flex-1">
          <div className="text-xl font-semibold text-gray-700 dark:text-gray-300">Loading Component...</div>
      </div>
  );

  const renderMainContent = () => {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center flex-1">
                <div className="text-xl font-semibold text-gray-700 dark:text-gray-300">Loading...</div>
            </div>
        )
    }
    
    if (currentView === 'dashboard') {
        return (
            <Suspense fallback={<SuspenseFallback />}>
                <Dashboard changeRequests={changeRequests} users={users} />
            </Suspense>
        );
    }

    return (
        <div className="flex flex-1 overflow-hidden">
            <div className="w-1/3 xl:w-1/4 border-r border-gray-200 dark:border-gray-700 flex flex-col">
               <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center mb-4">
                      <h2 className="text-xl font-bold">Change Requests</h2>
                      <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
                      >
                        <PlusIcon className="w-5 h-5" />
                        New
                      </button>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 block mb-1">Search</label>
                      <input
                        type="text"
                        placeholder="Search by title or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="sm:w-48">
                      <label className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 block mb-1">Status</label>
                      <select 
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as ChangeRequestStatus | 'ALL')}
                        className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                          <option value="ALL">All Statuses</option>
                          {Object.values(ChangeRequestStatus).map(status => (
                            <option key={status} value={status}>{status.replace('_', ' ')}</option>
                          ))}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <ChangeRequestList
                    changeRequests={filteredChangeRequests}
                    selectedCrId={selectedCr?.id}
                    onSelectCr={handleSelectCr}
                  />
                </div>
            </div>
            <div className="w-2/3 xl:w-3/4 flex-1 overflow-y-auto">
                {selectedCr ? (
                    <ChangeRequestDetail 
                      key={selectedCr.id} 
                      changeRequest={selectedCr} 
                      currentUser={currentUser}
                      users={users}
                      onUpdate={handleUpdateRequest}
                    />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-lg text-gray-500">
                          {filteredChangeRequests.length === 0
                            ? 'No requests present for your role yet.'
                            : 'Select a change request to view details.'}
                        </p>
                    </div>
                )}
            </div>
      </div>
    );
  };


  return (
    <div className="flex flex-col h-screen font-sans bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <SystemHealthCheck />
      <ToastNotifications />
      <Header
        currentUser={currentUser}
        onRequestLogout={handleRequestLogout}
      />
      <main className="flex flex-col flex-1 overflow-hidden">
        <div className="px-6 pt-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                    <ViewTab icon={<ListBulletIcon />} label="Requests" isActive={currentView === 'requests'} onClick={() => setCurrentView('requests')} />
                    {currentUser.role === UserRole.MANAGER && (
                        <ViewTab icon={<ChartBarIcon />} label="Dashboard" isActive={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
                    )}
                </div>
                <div className="flex gap-4 text-sm font-medium text-gray-400 pb-1">
                    <button
                        onClick={() => setIsExportModalOpen(true)}
                        className="inline-flex items-center gap-2 py-2 transition focus:outline-none focus:text-blue-400 hover:text-blue-400"
                    >
                        <DocumentArrowDownIcon className="w-4 h-4" />
                        Export
                    </button>
                    {currentUser?.role === UserRole.MANAGER && (
                        <button
                            onClick={() => setIsAuditLogViewerOpen(true)}
                            className="inline-flex items-center gap-2 py-2 transition focus:outline-none focus:text-blue-400 hover:text-blue-400"
                        >
                            <ExclamationCircleIcon className="w-4 h-4" />
                            Audit Logs
                        </button>
                    )}
                </div>
            </div>
        </div>
        {renderMainContent()}
      </main>
      {isModalOpen && (
        <Suspense fallback={null}>
            <CreateChangeRequestModal
              onClose={() => setIsModalOpen(false)}
              onCreate={handleCreateRequest}
              users={users}
              currentUser={currentUser}
            />
        </Suspense>
      )}
      {isExportModalOpen && (
        <Suspense fallback={null}>
          <ExportModal
            isOpen={isExportModalOpen}
            onClose={() => setIsExportModalOpen(false)}
            changeRequests={filteredChangeRequests}
          />
        </Suspense>
      )}
      {isAuditLogViewerOpen && (
        <Suspense fallback={null}>
          <AuditLogViewer
            isOpen={isAuditLogViewerOpen}
            onClose={() => setIsAuditLogViewerOpen(false)}
          />
        </Suspense>
      )}
      {isLogoutConfirmOpen && (
        <ConfirmationModal
          isOpen={isLogoutConfirmOpen}
          title="Confirm Logout"
          onClose={() => setIsLogoutConfirmOpen(false)}
          onConfirm={performLogout}
        >
          Are you sure you want to log out of the application?
        </ConfirmationModal>
      )}
    </div>
  );
};

interface ViewTabProps {
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const ViewTab: React.FC<ViewTabProps> = React.memo(({ icon, label, isActive, onClick }) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            isActive 
            ? 'border-blue-600 text-blue-600 dark:text-blue-400' 
            : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
        }`}
    >
        <div className="w-5 h-5">{icon}</div>
        {label}
    </button>
));


export default App;
