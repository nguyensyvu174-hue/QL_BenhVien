import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Users, Calendar, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

const QuickAction = ({ icon: Icon, label, onClick }: {
    icon: any;
    label: string;
    onClick: () => void;
}) => (
    <Button
        variant="outline"
        className="flex flex-col items-center justify-center h-24 w-full p-4"
        onClick={onClick}
    >
        <Icon className="w-6 h-6 mb-2" />
        <span className="text-sm">{label}</span>
    </Button>
);

export default function QuickActions() {
    const router = useRouter();

    const actions = [
        {
            icon: Plus,
            label: 'Thêm bệnh nhân',
            onClick: () => router.push('/patients?action=create'),
        },
        {
            icon: Users,
            label: 'Quản lý bác sĩ',
            onClick: () => router.push('/doctors'),
        },
        {
            icon: Calendar,
            label: 'Đặt lịch hẹn',
            onClick: () => router.push('/appointments?action=create'),
        },
        {
            icon: FileText,
            label: 'Hồ sơ bệnh án',
            onClick: () => router.push('/medical-records'),
        },
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle>Thao tác nhanh</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-4">
                    {actions.map((action, index) => (
                        <QuickAction key={index} {...action} />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}