// pages/index.tsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/use-auth';

export default function HomePage() {
    const [isMounted, setIsMounted] = useState(false);
    const router = useRouter();
    const { user, isMounted: authMounted } = useAuth();

    useEffect(() => {

        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (isMounted && authMounted) {
            if (user) {

                router.replace('/dashboard');
            } else {
                router.replace('/login');
            }
        }
    }, [user, router, isMounted, authMounted]);

    if (!isMounted || !authMounted) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
        </div>
    );
}