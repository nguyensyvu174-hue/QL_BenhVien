// hooks/use-api.ts
import { useCallback } from 'react';
import { useAuth } from './use-auth';

export const useApi = () => {
    const { token } = useAuth();

    const fetchApi = useCallback(async (url: string, options: RequestInit = {}) => {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options.headers as Record<string, string>),
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, {
            ...options,
            headers,
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    }, [token]);

    return { fetchApi };
};