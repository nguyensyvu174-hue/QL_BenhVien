// components/dashboard/recent-activity.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, User, Stethoscope, Clock } from 'lucide-react';

interface Activity {
    id: string;
    type: 'appointment' | 'patient' | 'doctor';
    title: string;
    description: string;
    time: string;
    status?: string;
    patientName?: string;
    doctorName?: string;
}

interface RecentActivityProps {
    activities: Activity[];
}

const getActivityIcon = (type: string) => {
    switch (type) {
        case 'appointment':
            return <Calendar className="h-4 w-4 text-blue-500" />;
        case 'patient':
            return <User className="h-4 w-4 text-green-500" />;
        case 'doctor':
            return <Stethoscope className="h-4 w-4 text-purple-500" />;
        default:
            return <Clock className="h-4 w-4 text-gray-500" />;
    }
};

const getStatusColor = (status: string) => {
    switch (status) {
        case 'scheduled':
            return 'bg-blue-100 text-blue-800';
        case 'completed':
            return 'bg-green-100 text-green-800';
        case 'cancelled':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
        return 'Vài phút trước';
    } else if (diffInHours < 24) {
        return `${diffInHours} giờ trước`;
    } else {
        return date.toLocaleDateString('vi-VN');
    }
};

export default function RecentActivity({ activities }: RecentActivityProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center">
                    <Clock className="h-5 w-5 mr-2" />
                    Hoạt động gần đây
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {activities.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">Không có hoạt động nào</p>
                    ) : (
                        activities.map((activity) => (
                            <div key={activity.id} className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    {getActivityIcon(activity.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {activity.title}
                                    </p>
                                    <p className="text-sm text-gray-500 truncate">
                                        {activity.description}
                                    </p>
                                    <div className="flex items-center justify-between mt-1">
                                        <span className="text-xs text-gray-400">
                                            {formatTime(activity.time)}
                                        </span>
                                        {activity.status && (
                                            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(activity.status)}`}>
                                                {activity.status === 'scheduled' ? 'Đã lên lịch' :
                                                    activity.status === 'completed' ? 'Hoàn thành' :
                                                        activity.status === 'cancelled' ? 'Đã hủy' : activity.status}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </CardContent>
        </Card>
    );
}