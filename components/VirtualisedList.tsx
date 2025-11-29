import React, { useState, useRef, useEffect } from 'react';

interface VirtualisedListProps<T> {
    items: T[];
    renderItem: (item: T) => React.ReactNode;
    itemHeight: number;
}

// VirtualisedList efficiently renders only the visible portion of a long list to improve performance
const VirtualisedList = <T extends { id: string }>({ items, renderItem, itemHeight }: VirtualisedListProps<T>) => {
    const [scrollTop, setScrollTop] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);

    // Calculate visible window height dynamically
    const containerHeight = containerRef.current?.clientHeight || 0;

    // Determine start and end indices of currently visible items
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(
        items.length - 1,
        Math.floor((scrollTop + containerHeight) / itemHeight)
    );

    const visibleItems = items.slice(startIndex, endIndex + 1);

    // Update scroll position to re-render visible items
    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        setScrollTop(e.currentTarget.scrollTop);
    };

    return (
        <div 
            ref={containerRef}
            onScroll={handleScroll} 
            className="w-full h-full overflow-y-auto relative"
        >
            {/* Spacer div maintains total scroll height */}
            <div style={{ height: `${items.length * itemHeight}px` }}>
                <ul
                    style={{
                        transform: `translateY(${startIndex * itemHeight}px)`,
                    }}
                    className="absolute top-0 left-0 w-full divide-y divide-gray-200 dark:divide-gray-700"
                >
                    {/* Render only items currently visible within the viewport */}
                    {visibleItems.map(item => (
                        <div key={item.id}>
                            {renderItem(item)}
                        </div>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default VirtualisedList;
