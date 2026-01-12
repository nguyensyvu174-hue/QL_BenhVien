// components/auth/protected-route.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredRole?: string | string[];
    fallbackPath?: string;
}

export default function ProtectedRoute({
    children,
    requiredRole,
    fallbackPath = '/dashboard'
}: ProtectedRouteProps) {
    const { user, hasPermission, isMounted } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isMounted) {
            // Nếu chưa đăng nhập, chuyển đến login
            if (!user) {
                router.push('/login');
                return;
            }

            // Kiểm tra quyền truy cập dựa trên path hiện tại
            const currentPath = window.location.pathname;
            if (!hasPermission(currentPath)) {
                router.push(fallbackPath);
                return;
            }

            // Kiểm tra role cụ thể nếu có yêu cầu
            if (requiredRole) {
                const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
                if (!requiredRoles.includes(user.role)) {
                    router.push(fallbackPath);
                    return;
                }
            }
        }
    }, [user, hasPermission, isMounted, router, requiredRole, fallbackPath]);

    // Hiển thị loading trong khi kiểm tra
    if (!isMounted || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    // Kiểm tra quyền cuối cùng trước khi render
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
    if (!hasPermission(currentPath)) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600">Truy cập bị từ chối</h1>
                    <p className="text-gray-600 mt-2">Bạn không có quyền truy cập trang này</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}