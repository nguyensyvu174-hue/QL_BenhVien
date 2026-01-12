import { Card, CardContent } from '@/components/ui/card';
import { Users, Stethoscope, Calendar, DollarSign } from 'lucide-react';

interface StatsCardsProps {
    stats?: {
        totalPatients?: number;
        totalDoctors?: number;
        totalAppointments?: number;
        revenue?: number;
    };
}

const StatCard = ({ title, value, icon: Icon, color }: {
    title: string;
    value: any;
    icon: any;
    color: string;
}) => (
    <Card>
        <CardContent className="p-6">
            <div className="flex items-center">
                <div className={`p-3 rounded-full ${color} mr-4`}>
                    <Icon className="h-6 w-6 text-white" />
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-600">{title}</p>
                    <p className="text-2xl font-bold text-gray-900">{value}</p>
                </div>
            </div>
        </CardContent>
    </Card>
);

export default function StatsCards({ stats = {} }: StatsCardsProps) {
    const {
        totalPatients = 0,
        totalDoctors = 0,
        totalAppointments = 0,
        revenue = 0,
    } = stats;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
                title="Tổng bệnh nhân"
                value={totalPatients}
                icon={Users}
                color="bg-blue-500"
            />
            <StatCard
                title="Tổng bác sĩ"
                value={totalDoctors}
                icon={Stethoscope}
                color="bg-green-500"
            />
            <StatCard
                title="Cuộc hẹn"
                value={totalAppointments}
                icon={Calendar}
                color="bg-purple-500"
            />
            <StatCard
                title="Doanh thu (VND)"
                value={new Intl.NumberFormat('vi-VN').format(revenue)}
                icon={DollarSign}
                color="bg-orange-500"
            />
        </div>
    );
}