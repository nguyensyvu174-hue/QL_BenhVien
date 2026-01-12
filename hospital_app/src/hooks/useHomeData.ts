import { useState, useEffect, useCallback } from 'react';
import { useCurrentApp } from '@/context/app.context';
import {
    getAllAppointmentsAPI
} from '@/utils/api';
import { Alert } from 'react-native';


export const useHomeData = (): IHomeDataHook => {
    const [refreshing, setRefreshing] = useState<boolean>(false);

    const [doctorsCount, setDoctorsCount] = useState<{ [key: number]: number }>({});
    const [appointments, setAppointments] = useState<IAppointment[]>([]);
    const [loadingAppointments, setLoadingAppointments] = useState<boolean>(false);
    const {
        appState,
        departments,
        doctors,

    } = useCurrentApp();


    const calculateDoctorsCount = useCallback((doctorsList: any) => {
        const countMap: { [key: number]: number } = {};
        doctorsList.forEach((doctor: any) => {
            const deptId = doctor.departmentId;
            countMap[deptId] = (countMap[deptId] || 0) + 1;
        });
        setDoctorsCount(countMap);
    }, []);



    useEffect(() => {
        if (doctors && doctors.length > 0) {

            calculateDoctorsCount(doctors);
        }
    }, [doctors, calculateDoctorsCount]);



    const handleAppointments = useCallback(async (): Promise<void> => {
        try {
            setLoadingAppointments(true);
            const patientId = appState?.patient.id;

            const [resScheduled, resConfirmed] = await Promise.all([
                getAllAppointmentsAPI({
                    limit: 5,
                    status: 'scheduled',
                    page: 1,
                    patientId
                }),
                getAllAppointmentsAPI({
                    limit: 5,
                    status: 'confirmed',
                    page: 1,
                    patientId
                })
            ]);

            const scheduledAppointments = resScheduled.data?.appointments || [];
            const confirmedAppointments = resConfirmed.data?.appointments || [];
            const allAppointments = [...scheduledAppointments, ...confirmedAppointments];

            const sortedAppointments = allAppointments
                .sort((a, b) => {
                    const dateA = new Date(`${a.appointmentDate} ${a.appointmentTime}`);
                    const dateB = new Date(`${b.appointmentDate} ${b.appointmentTime}`);
                    return dateA.getTime() - dateB.getTime();
                })
                .slice(0, 5);

            setAppointments(sortedAppointments);
        } catch (error) {
            console.log('Appointments error:', error);
            setAppointments([]);
        } finally {
            setLoadingAppointments(false);
        }
    }, [appState?.patient.id]);

    const onRefresh = useCallback(async (): Promise<void> => {
        setRefreshing(true);
        try {

            await Promise.all([handleAppointments()]);
        } catch (error) {
            console.log('Refresh error:', error);
        } finally {
            setRefreshing(false);
        }
    }, [handleAppointments]);

    useEffect(() => {


        handleAppointments();
    }, [handleAppointments]);

    const getDoctorsCount = useCallback((departmentId: number): number => {
        return doctorsCount[departmentId] || 0;
    }, [doctorsCount]);

    const getExperiencedDoctors = useCallback((): any => {
        return doctors.filter((doctor: any) => doctor.experience >= 30);
    }, [doctors]);

    return {
        refreshing,
        departments,
        doctors,
        doctorsCount,
        appointments,
        loadingAppointments,
        onRefresh,
        getDoctorsCount,
        getExperiencedDoctors
    };
};