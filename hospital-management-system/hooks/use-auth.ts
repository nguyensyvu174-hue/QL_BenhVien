// hooks/use-auth.ts
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '@/lib/api';
import { User, ROUTE_PERMISSIONS, RoutePermission } from '@/types';

interface AuthState {
    user: any | null;

    token: string | null;
    isLoading: boolean;
    isMounted: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    loadUser: () => Promise<void>;
    setMounted: () => void;
    hasPermission: (path: string) => boolean;
    canAccess: (roles: User['role'][]) => boolean;
    getAccessibleRoutes: () => RoutePermission[];
}

export const useAuth = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,

            token: null,
            isLoading: true,
            isMounted: false,

            setMounted: () => set({ isMounted: true }),

            login: async (email: string, password: string) => {
                try {
                    const response = await authAPI.login({ email, password });
                    set({
                        user: response.data.userData,

                        token: response.data.token,
                        isLoading: false
                    });
                    localStorage.setItem('token', response.data.token);
                    try {
                        const user = await authAPI.getProfile();
                        set({ user });

                    } catch (profileError) {

                    }
                } catch (error) {
                    set({ isLoading: false });
                    throw error;
                }
            },

            logout: () => {
                authAPI.logout();
                set({ user: null, token: null, isLoading: false });
                localStorage.removeItem('token');
            },

            loadUser: async () => {
                if (typeof window === 'undefined') {
                    set({ isLoading: false, isMounted: true });
                    return;
                }

                const token = localStorage.getItem('token');
                if (!token) {
                    set({ isLoading: false, isMounted: true });
                    return;
                }

                try {
                    const user = await authAPI.getProfile();
                    set({ user, token, isLoading: false, isMounted: true });
                } catch (error) {
                    localStorage.removeItem('token');
                    set({ user: null, token: null, isLoading: false, isMounted: true });
                }
            },

            // Kiểm tra quyền truy cập route
            hasPermission: (path: string) => {
                const { user } = get();
                if (!user) return false;

                const routePermission = ROUTE_PERMISSIONS.find(route => route.path === path);
                if (!routePermission) return false;

                return routePermission.roles.includes(user.role);
            },

            // Kiểm tra quyền dựa trên roles
            canAccess: (roles: User['role'][]) => {
                const { user } = get();
                if (!user) return false;
                return roles.includes(user.role);
            },

            // Lấy danh sách routes mà user có quyền truy cập
            getAccessibleRoutes: () => {
                const { user } = get();
                if (!user) return [];

                return ROUTE_PERMISSIONS.filter(route =>
                    route.roles.includes(user.role)
                );
            },
        }),
        {
            name: 'auth-storage',
            skipHydration: true,
        }
    )
);