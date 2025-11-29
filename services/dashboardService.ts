import { ChangeRequest, ChangeRequestStatus, ChangeRequestPriority, User, UserRole } from '../types';

// --- HELPERS ---

// Constant for milliseconds in a day (used in time calculations)
const MS_PER_DAY = 1000 * 60 * 60 * 24;
export const thirtyDaysAgo = new Date(Date.now() - 30 * MS_PER_DAY);

// Utility to calculate difference between two dates in days
const timeDiffInDays = (d1: Date, d2: Date): number => {
  return (d1.getTime() - d2.getTime()) / MS_PER_DAY;
};

// Check if a change request is resolved or closed
const isResolved = (cr: ChangeRequest) => 
  cr.status === ChangeRequestStatus.COMPLETED || cr.status === ChangeRequestStatus.CLOSED;

// --- KPI CALCULATIONS ---

// Function to calculate main dashboard KPIs like active requests and average resolution time
export const getDashboardKpis = (filteredRequests: ChangeRequest[], allRequests: ChangeRequest[]) => {
  const activeRequests = filteredRequests.filter(cr => !isResolved(cr) && cr.status !== ChangeRequestStatus.REJECTED).length;
  
  const resolvedInTimeRange = filteredRequests.filter(isResolved);
  const totalResolutionTime = resolvedInTimeRange.reduce((acc, cr) => {
    return acc + timeDiffInDays(new Date(cr.updatedAt), new Date(cr.createdAt));
  }, 0);
  const avgResolutionTime = resolvedInTimeRange.length > 0 ? (totalResolutionTime / resolvedInTimeRange.length).toFixed(1) + ' days' : 'N/A';
  
  // Randomized trend data for demo visuals (could be replaced by real analytics data)
  const getTrend = () => (Math.random() > 0.5 ? { direction: 'up' as const, value: (Math.random() * 10).toFixed(1) } : { direction: 'down' as const, value: (Math.random() * 10).toFixed(1) });

  return {
    activeRequests: { value: activeRequests, trend: getTrend() },
    avgResolutionTime: { value: avgResolutionTime, trend: getTrend() },
  };
};


// --- CHART DATA PROCESSORS ---

// Priority color mapping for charts
const priorityColors: Record<ChangeRequestPriority, string> = {
    [ChangeRequestPriority.CRITICAL]: '#DC2626',
    [ChangeRequestPriority.HIGH]: '#F97316',
    [ChangeRequestPriority.MEDIUM]: '#F59E0B',
    [ChangeRequestPriority.LOW]: '#16A34A',
};

// Generates dataset for priority-based pie or bar chart visualization
export const getPriorityChartData = (requests: ChangeRequest[]) => {
    const counts = requests.reduce((acc, cr) => {
        acc[cr.priority] = (acc[cr.priority] || 0) + 1;
        return acc;
    }, {} as Record<ChangeRequestPriority, number>);

    return Object.entries(counts).map(([label, value]) => ({
        label,
        value,
        color: priorityColors[label as ChangeRequestPriority],
    }));
};

// Generates chart data comparing tickets created vs resolved over a selected time range
export const getCreatedVsResolvedChartData = (requests: ChangeRequest[], timeRange: number) => {
    const dateBuckets: { [key: string]: { created: number, resolved: number } } = {};
    const today = new Date();
    
    for (let i = 0; i < timeRange; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        dateBuckets[dateString] = { created: 0, resolved: 0 };
    }

    requests.forEach(cr => {
        const createdDate = new Date(cr.createdAt).toISOString().split('T')[0];
        if (dateBuckets[createdDate]) {
            dateBuckets[createdDate].created++;
        }
        if (isResolved(cr)) {
            const resolvedDate = new Date(cr.updatedAt).toISOString().split('T')[0];
            if (dateBuckets[resolvedDate]) {
                dateBuckets[resolvedDate].resolved++;
            }
        }
    });
    
    const sortedDates = Object.keys(dateBuckets).sort();

    return {
        labels: sortedDates.map(d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric'})),
        datasets: [
            { label: 'Created', data: sortedDates.map(d => dateBuckets[d].created), color: '#3B82F6' },
            { label: 'Resolved', data: sortedDates.map(d => dateBuckets[d].resolved), color: '#10B981' },
        ]
    };
};

// Calculates number of resolved tickets per engineer to measure team performance
export const getTeamPerformanceChartData = (requests: ChangeRequest[], users: User[]) => {
    const resolvedCounts = requests.reduce((acc, cr) => {
        if (isResolved(cr) && cr.assignee) {
            acc[cr.assignee.id] = (acc[cr.assignee.id] || 0) + 1;
        }
        return acc;
    }, {} as Record<string, number>);

    const engineers = users.filter(u => u.role === UserRole.ENGINEER);

    return engineers.map(engineer => ({
        label: engineer.name.split(' ')[0],
        value: resolvedCounts[engineer.id] || 0,
    })).sort((a,b) => b.value - a.value);
};


// --- TABLE & FEED DATA ---

// Finds top 5 tickets that have been open the longest
export const getLongestOpenTickets = (requests: ChangeRequest[]) => {
    return requests
        .filter(cr => !isResolved(cr) && cr.status !== ChangeRequestStatus.REJECTED)
        .map(cr => ({
            ...cr,
            daysOpen: Math.floor(timeDiffInDays(new Date(), new Date(cr.createdAt)))
        }))
        .sort((a, b) => b.daysOpen - a.daysOpen)
        .slice(0, 5)
        .map(cr => ({
            id: cr.id,
            title: cr.title,
            assignee: cr.assignee?.name.split(' ')[0] || 'Unassigned',
            daysOpen: cr.daysOpen,
        }));
};

// Builds a recent activity feed combining ticket creation, assignment, and comments
export const getRecentActivity = (requests: ChangeRequest[], users: User[]) => {
    const activities: { id: string, message: string, time: string }[] = [];
    requests.forEach(cr => {
        activities.push({
            id: `${cr.id}-created`,
            message: `${cr.reporter.name.split(' ')[0]} created ticket ${cr.id}`,
            time: cr.createdAt,
        });
        if (cr.assignee && cr.createdAt !== cr.updatedAt) {
             activities.push({
                id: `${cr.id}-assigned`,
                message: `Ticket ${cr.id} assigned to ${cr.assignee.name.split(' ')[0]}`,
                time: cr.updatedAt,
            });
        }
        cr.comments.forEach(comment => {
            activities.push({
                id: comment.id,
                message: `${comment.user.name.split(' ')[0]} commented on ${cr.id}`,
                time: comment.createdAt,
            });
        });
    });

    // Sorts recent activities in descending order of time and returns top 7
    return activities
        .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
        .slice(0, 7);
};