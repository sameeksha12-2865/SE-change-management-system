
import React, { useState } from 'react';
import { ChangeRequest, User, UserRole, ChangeRequestStatus, ChangeRequestPriority, NotificationType } from '../types';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { PaperclipIcon, ChatBubbleLeftRightIcon, TagIcon, UserCircleIcon, CalendarIcon, ArrowPathIcon } from './Icons';
import { useNotifications } from '../contexts/NotificationContext';

interface ChangeRequestDetailProps {
  changeRequest: ChangeRequest;
  currentUser: User;
  users: User[];
  onUpdate: (updatedCr: ChangeRequest) => void;
}

const ChangeRequestDetail: React.FC<ChangeRequestDetailProps> = ({ changeRequest, currentUser, users, onUpdate }) => {
    const [newComment, setNewComment] = useState('');
    const { addNotification } = useNotifications();

    const canEdit = currentUser.role === UserRole.ENGINEER || currentUser.role === UserRole.MANAGER;

    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value as ChangeRequestStatus;
        onUpdate({ ...changeRequest, status: newStatus, updatedAt: new Date().toISOString() });
        addNotification(`Status changed to ${newStatus}`, NotificationType.INFO, { isToast: true });
    };

    const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newPriority = e.target.value as ChangeRequestPriority;
        onUpdate({ ...changeRequest, priority: newPriority, updatedAt: new Date().toISOString() });
        addNotification(`Priority changed to ${newPriority}`, NotificationType.INFO, { isToast: true });
    };

    const handleAssigneeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const assignee = users.find(u => u.id === e.target.value);
        onUpdate({ ...changeRequest, assignee, updatedAt: new Date().toISOString() });
        addNotification(`Assigned to ${assignee?.name || 'Unassigned'}`, NotificationType.ASSIGNMENT, { isToast: true });
    };
    
    const handleAddComment = () => {
        if (newComment.trim() === '') return;
        const comment = {
            id: `comment-${Date.now()}`,
            user: currentUser,
            content: newComment,
            createdAt: new Date().toISOString(),
        };
        onUpdate({ ...changeRequest, comments: [...changeRequest.comments, comment] });
        setNewComment('');
        addNotification(`Comment added to ${changeRequest.id}`, NotificationType.SUCCESS, { isToast: true });
    };

    return (
        <div className="p-6 h-full bg-white dark:bg-gray-800">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <span className="text-sm font-mono text-gray-500">{changeRequest.id}</span>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{changeRequest.title}</h1>
                </div>
                <div className="flex space-x-2">
                    <StatusBadge status={changeRequest.status} large />
                    <PriorityBadge priority={changeRequest.priority} large />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="md:col-span-2 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
                    <h2 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-200">Description</h2>
                    <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{changeRequest.description}</p>
                </div>

                <div className="space-y-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold border-b pb-2 border-gray-200 dark:border-gray-700">Details</h3>
                    <div className="space-y-3 text-sm">
                        <DetailItem icon={<UserCircleIcon />} label="Reporter" value={changeRequest.reporter.name} />
                        <DetailItem icon={<CalendarIcon />} label="Created" value={new Date(changeRequest.createdAt).toLocaleString()} />
                        <DetailItem icon={<ArrowPathIcon />} label="Updated" value={new Date(changeRequest.updatedAt).toLocaleString()} />
                        <DetailItem icon={<TagIcon />} label="Type" value={changeRequest.type.replace('_', ' ')} />
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Status</label>
                          <select value={changeRequest.status} onChange={handleStatusChange} disabled={!canEdit} className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:cursor-not-allowed">
                              {Object.values(ChangeRequestStatus).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Priority</label>
                          <select value={changeRequest.priority} onChange={handlePriorityChange} disabled={!canEdit} className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:cursor-not-allowed">
                              {Object.values(ChangeRequestPriority).map(p => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>
                        {currentUser.role !== UserRole.REQUESTER && (
                          <div>
                              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Assignee</label>
                              <select value={changeRequest.assignee?.id || ''} onChange={handleAssigneeChange} disabled={!canEdit} className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:cursor-not-allowed">
                                  <option value="">Unassigned</option>
                                  {users.filter(u => u.role !== UserRole.REQUESTER).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                              </select>
                          </div>
                        )}
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><ChatBubbleLeftRightIcon /> Comments ({changeRequest.comments.length})</h2>
                    <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                        {changeRequest.comments.map(comment => (
                            <div key={comment.id} className="flex items-start space-x-3">
                                <img src={comment.user.avatarUrl} alt={comment.user.name} className="w-8 h-8 rounded-full mt-1" />
                                <div className="flex-1 bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold text-sm">{comment.user.name}</p>
                                        <p className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString()}</p>
                                    </div>
                                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{comment.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 flex space-x-2">
                        <textarea 
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Add a comment..." 
                            rows={2}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button onClick={handleAddComment} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 self-end">Post</button>
                    </div>
                </div>
                <div>
                    <h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><PaperclipIcon /> Attachments ({changeRequest.attachments.length})</h2>
                    <ul className="space-y-2">
                        {changeRequest.attachments.map(att => (
                            <li key={att.id} className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 p-2 rounded-md">
                                <a href={att.fileUrl} className="text-blue-600 dark:text-blue-400 hover:underline text-sm">{att.fileName}</a>
                                <span className="text-xs text-gray-500">by {att.uploadedBy.name.split(' ')[0]}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

const DetailItem: React.FC<{icon: React.ReactNode, label: string, value: string}> = ({icon, label, value}) => (
    <div className="flex items-start">
        <div className="flex-shrink-0 w-5 h-5 text-gray-400 mt-0.5">{icon}</div>
        <div className="ml-2">
            <p className="text-gray-500 dark:text-gray-400">{label}</p>
            <p className="font-medium text-gray-800 dark:text-gray-200">{value}</p>
        </div>
    </div>
);

export default ChangeRequestDetail;