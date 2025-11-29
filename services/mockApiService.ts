import { ChangeRequest } from '../types';

const STORAGE_KEY = 'cms_change_requests';

const LEGACY_SEED_REQUEST_IDS = new Set([
    'CR-1001',
    'CR-1002',
    'CR-1003',
    'CR-1004',
    'CR-1005',
    'CR-9881',
]);

const isLegacySeedData = (data: unknown): data is ChangeRequest[] => {
    if (!Array.isArray(data)) {
        return false;
    }

    if (data.length === 0) {
        return false;
    }

    return data.every(
        (item) =>
            typeof item === 'object' &&
            item !== null &&
            'id' in item &&
            typeof item.id === 'string' &&
            LEGACY_SEED_REQUEST_IDS.has(item.id)
    );
};

export const getChangeRequests = (): ChangeRequest[] => {
    try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        if (!storedData) {
            return [];
        }

        const parsedData = JSON.parse(storedData);

        if (isLegacySeedData(parsedData)) {
            localStorage.removeItem(STORAGE_KEY);
            return [];
        }

        if (!Array.isArray(parsedData)) {
            return [];
        }

        const sanitizedData = (parsedData as ChangeRequest[]).filter(
            (request) => request && !LEGACY_SEED_REQUEST_IDS.has(request.id)
        );

        if (sanitizedData.length !== parsedData.length) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizedData));
        }

        return sanitizedData;
    } catch (error) {
        console.error('Failed to parse data from localStorage', error);
        return [];
    }
};

export const saveChangeRequests = (requests: ChangeRequest[]) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch (error) {
        console.error('Failed to save data to localStorage', error);
    }
};

export const clearChangeRequests = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error('Failed to clear change requests from localStorage', error);
    }
};
