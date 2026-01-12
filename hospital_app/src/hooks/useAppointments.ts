import { useState, useEffect, useCallback } from 'react';
import { useCurrentApp } from '@/context/app.context';
import {
    getAllAppointmentsAPI,
    getAllMedicalRecordsAPI,
    getCancelAppoimentdAPI,
    updateAppointmentAPI
} from '@/utils/api';


export const useAppointments = (): IAppointmentHook => {
    const [refreshing, setRefreshing] = useState<boolean>(false);
    const [appointments, setAppointments] = useState<IAppointment[]>([]);
    const [loadingAppointments, setLoadingAppointments] = useState<boolean>(false);

    const { appState } = useCurrentApp();

    const fetchAppointments = useCallback(async (): Promise<void> => {
        try {
            setLoadingAppointments(true);
            const res = await getAllAppointmentsAPI({
                limit: 100,
                patientId: appState?.userData.profileId
            });

            if (res.data) {
                setAppointments(res.data.appointments || []);
            }
        } catch (error) {
            console.log('Error fetching appointments: ', error);
            setAppointments([]);
        } finally {
            setLoadingAppointments(false);
        }
    }, [appState?.userData.profileId]);

    const checkAndCancelExpiredAppointments = useCallback(async (): Promise<void> => {
        try {
            const now = new Date();
            const today = now.toISOString().split('T')[0];
            const currentTime = now.toTimeString().split(' ')[0].substring(0, 5);

            const getExpiryTime = (appointmentTime: string): string => {
                const [hours, minutes] = appointmentTime.split(':').map(Number);
                const appointmentDate = new Date();
                appointmentDate.setHours(hours, minutes + 15, 0, 0);
                return appointmentDate.toTimeString().split(' ')[0].substring(0, 5);
            };

            for (const appointment of appointments) {
                if ((appointment.status === 'scheduled') && !appointment.isCancelled) {
                    const appointmentDate = appointment.appointmentDate;
                    const appointmentTime = appointment.appointmentTime;
                    const expiryTime = getExpiryTime(appointmentTime);

                    if (appointmentDate < today ||
                        (appointmentDate === today && currentTime > expiryTime)) {
                        try {
                            await getCancelAppoimentdAPI(appointment.id);
                        } catch (error) {
                            console.error(`Lỗi khi hủy lịch hẹn ${appointment.id}:`, error);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Lỗi khi kiểm tra lịch hẹn quá hạn:', error);
        }
    }, [appointments]);

    const onRefresh = useCallback(async (): Promise<void> => {
        setRefreshing(true);
        try {
            await fetchAppointments();
            await checkAndCancelExpiredAppointments();
        } catch (error) {
            console.log('Refresh error:', error);
        } finally {
            setRefreshing(false);
        }
    }, [fetchAppointments, checkAndCancelExpiredAppointments]);

    useEffect(() => {
        fetchAppointments();
    }, [fetchAppointments]);

    useEffect(() => {
        checkAndCancelExpiredAppointments();
        const interval = setInterval(checkAndCancelExpiredAppointments, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, [checkAndCancelExpiredAppointments]);

    return {
        refreshing,
        appointments,
        loadingAppointments,
        onRefresh,
        fetchAppointments,
        checkAndCancelExpiredAppointments
    };
};