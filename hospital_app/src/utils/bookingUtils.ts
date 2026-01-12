

export const generateWeekDates = (): Date[] => {
    const dates: Date[] = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        dates.push(date);
    }
    return dates;
};

export const getWeekDays = (): string[] => ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const getAllPossibleSlots = (): string[] => {
    const slots: string[] = [];
    // Tạo các slot từ 8:00 đến 17:00, mỗi slot 30 phút
    for (let hour = 8; hour <= 17; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            if (hour === 17 && minute > 0) break; // Dừng sau 17:00
            const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            slots.push(time);
        }
    }
    return slots;
};

export const formatCurrency = (amount: number): string => {
    return amount?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") + ' đ' || '0 đ';
};

export const validateBookingForm = (selectedTime: string): string | null => {

    if (!selectedTime) {
        return 'Vui lòng chọn khung giờ khám';
    }



    return null;
};