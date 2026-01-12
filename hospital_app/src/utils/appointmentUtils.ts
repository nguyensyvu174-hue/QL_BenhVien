import { Platform } from 'react-native';


export const processImageUrl = (imageUrl: string | null): string | null => {
    if (!imageUrl) return null;

    let processedUrl = imageUrl;

    if (!processedUrl.startsWith('http')) {
        processedUrl = `http://${processedUrl}`;
    }

    if (__DEV__) {
        if (Platform.OS === 'android') {
            if (processedUrl.includes('localhost:3000')) {
                processedUrl = processedUrl.replace('localhost:3000', '10.0.2.2:8080');
            }
            if (processedUrl.includes('localhost')) {
                processedUrl = processedUrl.replace('localhost', '10.0.2.2');
            }
        } else {
            if (processedUrl.includes('localhost:3000')) {
                processedUrl = processedUrl.replace('localhost:3000', 'localhost:5000');
            }
        }
    }

    return processedUrl;
};

export const formatDate = (dateString: any): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

export const formatTime = (timeString: string): string => {
    return timeString.substring(0, 5);
};

export const getStatusColor = (status: string): string => {
    switch (status) {
        case 'scheduled': return '#2196F3';
        case 'confirmed': return '#4CAF50';
        case 'completed': return '#9C27B0';
        case 'cancelled': return '#F44336';
        case 'no_show': return '#FF9800';
        case 'pending': return '#FFA000';
        default: return '#666';
    }
};

export const getStatusText = (status: string): string => {
    switch (status) {
        case 'scheduled': return 'Đã đặt lịch';
        case 'confirmed': return 'Đã xác nhận';
        case 'completed': return 'Đã hoàn thành';
        case 'cancelled': return 'Đã hủy';
        case 'no_show': return 'Không đến';
        case 'pending': return 'Chờ xác nhận';
        default: return status;
    }
};

export const getStatusIcon = (status: string): string => {
    switch (status) {
        case 'scheduled': return 'time';
        case 'confirmed': return 'checkmark-circle';
        case 'completed': return 'checkmark-done-circle';
        case 'cancelled': return 'close-circle';
        case 'no_show': return 'warning';
        case 'pending': return 'time-outline';
        default: return 'help-circle';
    }
};

export const getPaymentStatusColor = (status?: string): string => {
    switch (status) {
        case 'paid': return '#4CAF50';
        case 'pending': return '#FFA000';
        case 'refunded': return '#2196F3';
        case 'failed': return '#F44336';
        default: return '#666';
    }
};

export const getPaymentStatusText = (status?: string): string => {
    switch (status) {
        case 'paid': return 'Đã thanh toán';
        case 'pending': return 'Chờ thanh toán';
        case 'refunded': return 'Đã hoàn tiền';
        case 'failed': return 'Thanh toán lỗi';
        default: return 'Chưa thanh toán';
    }
};

export const canEditAppointment = (appointment: IAppointment): boolean => {
    const now = new Date();
    const appointmentDateTime = new Date(`${appointment.appointmentDate}T${appointment.appointmentTime}`);
    const timeDifference = appointmentDateTime.getTime() - now.getTime();
    const hoursDifference = timeDifference / (1000 * 60 * 60);

    return hoursDifference >= 24 && ['scheduled', 'confirmed'].includes(appointment.status);
};

export const commonCancellationReasons = [
    'Có việc đột xuất',
    'Thay đổi kế hoạch',
    'Đã khỏi bệnh',
    'Tìm được bác sĩ khác',
    'Không thể sắp xếp thời gian',
    'Lý do sức khỏe',
    'Khác...'
];