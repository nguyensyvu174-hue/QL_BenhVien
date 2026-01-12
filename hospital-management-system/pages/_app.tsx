// pages/_app.tsx
import { useState, useEffect } from 'react';
import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ToastContainer } from 'react-toastify';
import { useAuth } from '@/hooks/use-auth';
import Layout from '@/components/layout/layout';
import ProtectedRoute from '@/components/auth/protected-route';
import '@/styles/globals.css';
import 'react-toastify/dist/ReactToastify.css';
import 'react-datepicker/dist/react-datepicker.css';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000,
            retry: 1,
        },
    },
});

// Route configuration với phân quyền
type RouteConfig =
    | { protected: false }
    | { protected: true; roles: string[] };
const ROUTE_CONFIG: Record<string, RouteConfig> = {
    // Public routes - không cần đăng nhập
    '/login': { protected: false },

    // Protected routes với role requirements
    '/dashboard': { protected: true, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
    '/patients': { protected: true, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
    '/doctors': { protected: true, roles: ['admin'] },
    '/appointments': { protected: true, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
    '/departments': { protected: true, roles: ['admin'] },
    '/medical-records': { protected: true, roles: ['admin', 'doctor'] },
    '/users': { protected: true, roles: ['admin'] },
    '/settings': { protected: true, roles: ['admin', 'doctor', 'nurse', 'receptionist'] },
};

function AuthWrapper({ children }: { children: React.ReactNode }) {
    const [isMounted, setIsMounted] = useState(false);
    const { isLoading, loadUser, user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        setIsMounted(true);
        loadUser();
    }, [loadUser]);

    useEffect(() => {
        if (isMounted && !isLoading) {
            const currentPath = router.pathname;
            const routeConfig = ROUTE_CONFIG[currentPath as keyof typeof ROUTE_CONFIG] || { protected: true };

            // Nếu route cần bảo vệ mà chưa đăng nhập
            if (routeConfig.protected && !user) {
                router.push('/login');
                return;
            }
            // if (currentPath === '/dashboard' && user && user.role === 'patient') {
            //     router.push('/login');
            //     return;
            // }
            // Nếu đã đăng nhập nhưng truy cập login
            if (currentPath === '/login' && user) {
                router.push('/dashboard');
                return;
            }


        }
    }, [isMounted, isLoading, user, router]);

    if (!isMounted || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return <>{children}</>;
}

export default function App({ Component, pageProps, router }: AppProps) {
    const currentPath = router.pathname;
    const isLoginPage = currentPath === '/login';

    // Lấy cấu hình route
    const routeConfig = ROUTE_CONFIG[currentPath as keyof typeof ROUTE_CONFIG] || { protected: true };

    const getContent = () => {
        if (isLoginPage) {
            return <Component {...pageProps} />;
        }

        if (routeConfig.protected) {
            return (
                <ProtectedRoute
                    requiredRole={routeConfig.roles}
                    fallbackPath="/dashboard"
                >
                    <Layout>
                        <Component {...pageProps} />
                    </Layout>
                </ProtectedRoute>
            );
        }

        return (
            <Layout>
                <Component {...pageProps} />
            </Layout>
        );
    };

    return (
        <QueryClientProvider client={queryClient}>
            <AuthWrapper>
                {getContent()}
            </AuthWrapper>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    );
}