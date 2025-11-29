
import React, { useCallback } from 'react';
import { ChangeRequest } from '../types';
import ChangeRequestListItem from './ChangeRequestListItem';
import VirtualisedList from './VirtualisedList';

interface ChangeRequestListProps {
  changeRequests: ChangeRequest[];
  selectedCrId?: string | null;
  onSelectCr: (cr: ChangeRequest) => void;
}

const ChangeRequestList: React.FC<ChangeRequestListProps> = ({ changeRequests, selectedCrId, onSelectCr }) => {
  if (changeRequests.length === 0) {
    return <div className="p-4 text-center text-gray-500">No change requests found.</div>;
  }
  
  const renderItem = useCallback((cr: ChangeRequest) => (
    <ChangeRequestListItem
        key={cr.id}
        changeRequest={cr}
        isSelected={cr.id === selectedCrId}
        onSelect={onSelectCr}
    />
  ), [selectedCrId, onSelectCr]);

  return (
    <VirtualisedList
        items={changeRequests}
        renderItem={renderItem}
        itemHeight={92} // Approximate height of a ChangeRequestListItem
    />
  );
};

export default ChangeRequestList;
