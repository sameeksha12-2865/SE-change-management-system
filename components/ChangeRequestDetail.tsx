import React, { useState } from 'react';
import { ChangeRequest, User, UserRole, ChangeRequestStatus, ChangeRequestPriority, NotificationType } from '../types';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { ChatBubbleLeftRightIcon, TagIcon, UserCircleIcon, CalendarIcon, ArrowPathIcon } from './Icons';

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
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between mb-6">
                <div>
                    <span className="text-sm font-mono text-gray-500">{changeRequest.id}</span>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{changeRequest.title}</h1>
                </div>
                <div className="flex space-x-2">
                    <StatusBadge status={changeRequest.status} large />
                    <PriorityBadge priority={changeRequest.priority} large />
                </div>
            </div>
            <div className="grid gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <div className="flex flex-col gap-6 pb-10">
                    <section className="bg-gray-50 dark:bg-gray-900/50 px-6 py-7 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-700/40">
                        <h2 className="text-lg font-semibold mb-3 text-gray-800 dark:text-gray-200">Description</h2>
                        <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                            {changeRequest.description?.trim() || 'No description provided.'}
                        </p>
                    </section>

                    <section className="bg-gray-50 dark:bg-gray-900/50 px-6 py-7 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-700/40 space-y-6 flex-1">
                        <div className="flex items-center justify-between pb-1 border-b border-gray-200/70 dark:border-gray-700/60">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Details</h3>
                            <span className="text-xs uppercase tracking-wide text-gray-400">Change metadata</span>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <DetailItem icon={<UserCircleIcon />} label="Reporter" value={changeRequest.reporter.name} />
                            <DetailItem icon={<ArrowPathIcon />} label="Updated" value={new Date(changeRequest.updatedAt).toLocaleString()} />
                            <DetailItem icon={<CalendarIcon />} label="Created" value={new Date(changeRequest.createdAt).toLocaleString()} />
                            <DetailItem icon={<TagIcon />} label="Type" value={changeRequest.type.replace('_', ' ')} />
                        </div>

                        <div className="grid gap-3 mt-4 xl:grid-cols-3 md:grid-cols-2">
                            <FieldControl
                                label="Status"
                                value={changeRequest.status}
                                onChange={handleStatusChange}
                                options={Object.values(ChangeRequestStatus)}
                                disabled={!canEdit}
                            />
                            <FieldControl
                                label="Priority"
                                value={changeRequest.priority}
                                onChange={handlePriorityChange}
                                options={Object.values(ChangeRequestPriority)}
                                disabled={!canEdit}
                            />
                            <FieldControl
                                label="Assignee"
                                value={changeRequest.assignee?.id || ''}
                                onChange={handleAssigneeChange}
                                options={[{ value: '', label: 'Unassigned' }, ...users.filter(u => u.role !== UserRole.REQUESTER).map(u => ({ value: u.id, label: u.name }))]}
                                disabled={!canEdit}
                                isCustom
                            />
                        </div>
                    </section>
                </div>

                <aside className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg shadow-sm border border-gray-200/60 dark:border-gray-700/40 h-fit xl:self-start">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold flex items-center gap-2"><ChatBubbleLeftRightIcon /> Comments ({changeRequest.comments.length})</h2>
                    </div>
                    <div className="space-y-3 max-h-[22rem] overflow-y-auto pr-1 mb-4">
                        {changeRequest.comments.length === 0 ? (
                            <p className="text-sm text-gray-500 dark:text-gray-400">No comments yet. Start the conversation below.</p>
                        ) : (
                            changeRequest.comments.map(comment => (
                                <div key={comment.id} className="flex items-start space-x-3">
                                    <img src={comment.user.avatarUrl} alt={comment.user.name} className="w-8 h-8 rounded-full mt-1" />
                                    <div className="flex-1 bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                        <div className="flex justify-between items-center">
                                            <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{comment.user.name}</p>
                                            <p className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString()}</p>
                                        </div>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{comment.content}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="flex flex-col gap-3">
                        <textarea 
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Add a comment..." 
                            rows={3}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button onClick={handleAddComment} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 self-end">Post</button>
                    </div>
                </aside>
            </div>
        </div>
    );
};

interface FieldControlProps {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options: Array<string | { value: string; label: string }>;
    disabled?: boolean;
    isCustom?: boolean;
}

const FieldControl: React.FC<FieldControlProps> = ({ label, value, onChange, options, disabled = false, isCustom = false }) => {
    const normalizedOptions = options.map(option =>
        typeof option === 'string'
            ? { value: option, label: option.replace(/_/g, ' ') }
            : option
    );

    return (
        <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</label>
            <select
                value={value}
                onChange={onChange}
                disabled={disabled}
                className={`w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm ${disabled ? 'disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:cursor-not-allowed' : ''}`}
            >
                {normalizedOptions.map(option => (
                    <option key={option.value} value={option.value}>
                        {isCustom ? option.label : option.label.toUpperCase()}
                    </option>
                ))}
            </select>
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