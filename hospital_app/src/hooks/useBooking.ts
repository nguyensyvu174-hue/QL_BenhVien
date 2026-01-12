import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';

import { getDoctorByIdAPI, getAvailableSlotsAPI, createAppointmentAPI } from '@/utils/api';
import { useCurrentApp } from '@/context/app.context';

export const useBooking = (doctorId: string | string[], departmentId: string | string[]) => {
    const [doctor, setDoctor] = useState<IDoctor | null>(null);
    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [bookedSlots, setBookedSlots] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedTime, setSelectedTime] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);


    const { appState } = useCurrentApp();

    const [patientInfo, setPatientInfo] = useState<IBookingFormData>({
        fullName: '',
        phone: '',
        gender: '',
        dateOfBirth: '',
        address: '',
        symptoms: ''
    });

    // Format date for API (YYYY-MM-DD)
    const formatDateForAPI = useCallback((date: Date): string => {
        return date.toISOString().split('T')[0];
    }, []);

    // Format date for display
    const formatDateForDisplay = useCallback((date: Date): string => {
        return date.toLocaleDateString('vi-VN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }, []);

    // Lấy thông tin bác sĩ
    const fetchDoctor = useCallback(async (): Promise<void> => {
        try {
            const res = await getDoctorByIdAPI(Number(doctorId));
            if (res.data) {
                setDoctor(res.data);
            }
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể tải thông tin bác sĩ');
        } finally {
            setLoading(false);
        }
    }, [doctorId]);

    // Lấy khung giờ trống từ API
    const fetchAvailableSlots = useCallback(async (date: Date): Promise<void> => {
        if (!doctorId) return;

        setLoadingSlots(true);
        setSelectedTime(''); // Reset selected time khi đổi ngày

        try {
            const formattedDate = formatDateForAPI(date);
            const res = await getAvailableSlotsAPI({
                doctorId,
                date: formattedDate
            });

            if (res.success) {
                setAvailableSlots(res.availableSlots || []);
                setBookedSlots(res.bookedSlots || []);
            } else {
                Alert.alert('Lỗi', res.message || 'Không thể tải khung giờ trống');
                setAvailableSlots([]);
                setBookedSlots([]);
            }
        } catch (error) {
            console.error('Error fetching slots:', error);
            Alert.alert('Lỗi', 'Không thể tải khung giờ trống');
            setAvailableSlots([]);
            setBookedSlots([]);
        } finally {
            setLoadingSlots(false);
        }
    }, [doctorId, formatDateForAPI]);

    // Hàm kiểm tra slot có bị booked không
    const isSlotBooked = useCallback((time: string): boolean => {
        const normalizeTime = (timeStr: string): string => {
            if (timeStr.includes(':') && timeStr.split(':').length === 3) {
                const [hours, minutes] = timeStr.split(':');
                return `${hours}:${minutes}`;
            }
            return timeStr;
        };

        const normalizedTime = normalizeTime(time);
        return bookedSlots.some((bookedTime: string) =>
            normalizeTime(bookedTime) === normalizedTime
        );
    }, [bookedSlots]);

    // Hàm kiểm tra slot có available không
    const isSlotAvailable = useCallback((time: string): boolean => {
        return availableSlots.includes(time);
    }, [availableSlots]);

    // Hàm kiểm tra slot đã qua giờ hiện tại
    const isSlotPassed = useCallback((time: string, date: Date): boolean => {
        const today = new Date();
        const selected = new Date(date);

        // Chỉ kiểm tra nếu là ngày hôm nay
        if (today.toDateString() !== selected.toDateString()) {
            return false;
        }

        const [hours, minutes] = time.split(':').map(Number);
        const slotTime = new Date();
        slotTime.setHours(hours, minutes, 0, 0);

        const currentTime = new Date();

        return slotTime < currentTime;
    }, []);

    // Hàm kiểm tra slot có thể chọn được không
    const isSlotSelectable = useCallback((time: string, date: Date): boolean => {
        return isSlotAvailable(time) && !isSlotBooked(time) && !isSlotPassed(time, date);
    }, [isSlotAvailable, isSlotBooked, isSlotPassed]);

    // Format time slot để hiển thị
    const formatTimeSlot = useCallback((time: string): string => {
        const [hours, minutes] = time.split(':');
        const startTime = new Date();
        startTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        const endTime = new Date(startTime.getTime() + 30 * 60000); // +30 minutes

        const formatTime = (date: Date): string => {
            return date.toTimeString().slice(0, 5);
        };

        return `${formatTime(startTime)} - ${formatTime(endTime)}`;
    }, []);

    // Kiểm tra xem một time slot có phải là buổi sáng không
    const isMorningSlot = useCallback((time: string): boolean => {
        const hour = parseInt(time.split(':')[0]);
        return hour < 12;
    }, []);

    // Submit appointment
    const submitAppointment = useCallback(async (): Promise<boolean> => {
        try {
            if (!doctor) return false;

            const appointmentData: IBookingData = {
                doctorId: Number(doctorId),
                departmentId: departmentId ? Number(departmentId) : null,
                patientId: appState?.patient.id || 0,
                appointmentDate: formatDateForAPI(selectedDate),
                appointmentTime: selectedTime,
                reason: patientInfo.symptoms,
                status: 'scheduled',
                consultationFee: doctor.consultationFee,
            };

            const response = await createAppointmentAPI(appointmentData);
            return !!response.appointment;
        } catch (error) {
            console.error('Appointment creation failed:', error);
            return false;
        }
    }, [doctor, doctorId, departmentId, appState, formatDateForAPI, selectedDate, selectedTime, patientInfo]);

    useEffect(() => {
        if (doctorId) {
            fetchDoctor();
        }
    }, [doctorId, fetchDoctor]);

    useEffect(() => {
        fetchAvailableSlots(selectedDate);
    }, [selectedDate, fetchAvailableSlots]);

    return {
        doctor,
        availableSlots,
        bookedSlots,
        loading,
        loadingSlots,
        selectedDate,
        selectedTime,
        showDatePicker,
        patientInfo,
        setSelectedDate,
        setSelectedTime,
        setShowDatePicker,
        setPatientInfo,
        formatDateForDisplay,
        formatTimeSlot,
        isMorningSlot,
        isSlotBooked,
        isSlotAvailable,
        isSlotPassed,
        isSlotSelectable,
        fetchAvailableSlots,
        submitAppointment
    };
};