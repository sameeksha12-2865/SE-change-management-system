import React, { useState } from 'react';
import { ChangeRequest, User, UserRole, ChangeRequestType, ChangeRequestPriority, ChangeRequestStatus } from '../types';
import Modal from './Modal';

interface CreateChangeRequestModalProps {
  onClose: () => void;
  onCreate: (newCrData: Omit<ChangeRequest, 'id' | 'reporter' | 'createdAt' | 'updatedAt' | 'comments' | 'attachments'>) => void;
  users: User[];
  currentUser: User;
}

const CreateChangeRequestModal: React.FC<CreateChangeRequestModalProps> = ({ onClose, onCreate, users, currentUser }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ChangeRequestType>(ChangeRequestType.FEATURE_REQUEST);
  const [priority, setPriority] = useState<ChangeRequestPriority>(ChangeRequestPriority.MEDIUM);
  const [assigneeId, setAssigneeId] = useState<string>('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
        alert("Title and Description are required.");
        return;
    }

    const assignee = users.find(u => u.id === assigneeId);
    
    onCreate({
        title,
        description,
        type,
        priority,
        status: ChangeRequestStatus.PENDING,
        assignee,
    });
  };

  const modalFooter = (
    <>
      <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
        Cancel
      </button>
      <button type="submit" form="create-cr-form" className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
        Create Request
      </button>
    </>
  );

  return (
    <Modal isOpen={true} onClose={onClose} title="Create New Change Request" footer={modalFooter}>
      <form id="create-cr-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
          <textarea
            id="description"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div className={`grid grid-cols-1 gap-4 ${currentUser.role === UserRole.REQUESTER ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                <select id="type" value={type} onChange={e => setType(e.target.value as ChangeRequestType)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                    {Object.values(ChangeRequestType).map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
                <select id="priority" value={priority} onChange={e => setPriority(e.target.value as ChangeRequestPriority)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                    {Object.values(ChangeRequestPriority).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
            </div>
            {/* Only show assignee field to Managers and Engineers */}
            {currentUser.role !== UserRole.REQUESTER && (
              <div>
                  <label htmlFor="assignee" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Assignee</label>
                  <select id="assignee" value={assigneeId} onChange={e => setAssigneeId(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                        <option value="">Unassigned</option>
                        {users.filter(u => u.role !== UserRole.REQUESTER).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
              </div>
            )}
        </div>
      </form>
    </Modal>
  );
};

export default CreateChangeRequestModal;