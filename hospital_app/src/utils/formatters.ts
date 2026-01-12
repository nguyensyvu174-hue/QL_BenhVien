export const formatTime = (timeString: string): string => {
    return timeString?.substring(0, 5) || '';
};

export const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

export const getStatusText = (status: string): string => {
    const statusMap: { [key: string]: string } = {
        'confirmed': 'Đã xác nhận',
        'scheduled': 'Đã lên lịch',
        'pending': 'Chờ xác nhận',
        'cancelled': 'Đã hủy',
        'completed': 'Đã hoàn thành',
        'no_show': 'Không đến'
    };
    return statusMap[status] || status;
};

export const getStatusColor = (status: string): string => {
    const colorMap: { [key: string]: string } = {
        'confirmed': '#4CAF50',
        'completed': '#4CAF50',
        'scheduled': '#FFA000',
        'pending': '#FFA000',
        'cancelled': '#F44333',
        'no_show': '#F44333'
    };
    return colorMap[status] || '#666';
};