// pages/dashboard.tsx
'use client';


import { useQuery } from '@tanstack/react-query';
import { dashboardAPI } from '@/lib/api';
import StatsCards from '@/components/dashboard/stats-cards';
import RecentActivity from '@/components/dashboard/recent-activity';
import QuickActions from '@/components/dashboard/quick-actions';

export default function DashboardPage() {

    const { data: stats, isLoading: statsLoading } = useQuery({
        queryKey: ['dashboard-stats'],
        queryFn: dashboardAPI.getStats,

    });

    const { data: activities, isLoading: activitiesLoading } = useQuery({
        queryKey: ['recent-activities'],
        queryFn: dashboardAPI.getRecentActivities,
    });

    if (statsLoading || activitiesLoading) {
        return (
            <div className="animate-pulse">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-gray-200 h-32 rounded-lg"></div>
                    ))}
                </div>
                <div className="bg-gray-200 h-96 rounded-lg"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <span className="text-sm text-gray-500">
                    {new Date().toLocaleDateString('vi-VN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    })}
                </span>
            </div>

            <StatsCards stats={stats} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <RecentActivity activities={activities || []} />
                </div>
                <div className="lg:col-span-1">
                    <QuickActions />
                </div>
            </div>
        </div>
    );
}