import React, { useState, useMemo, useEffect } from 'react';
import {
    View,
    ScrollView,
    StyleSheet,
    RefreshControl,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Toast from 'react-native-root-toast';

import { useAppointments } from '@/hooks/useAppointments';
import { TabSelector } from '@/components/appointments/TabSelector';
import { AppointmentCard } from '@/components/appointments/AppointmentCard';
import { EmptyState } from '@/components/appointments/EmptyState';
import { ExaminationResultModal } from '@/components/appointments/ExaminationResultModal';
import { EditAppointmentModal } from '@/components/appointments/EditAppointmentModal';
import { CancelAppointmentModal } from '@/components/appointments/CancelAppointmentModal';
import { useNotification } from '@/hooks/useNotification';
import { NotificationSettings } from '@/components/NotificationSettings';


const AppointmentsScreen: React.FC = () => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<IAppointment | null>(null);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editingAppointment, setEditingAppointment] = useState<IAppointment | null>(null);
    const [cancelModalVisible, setCancelModalVisible] = useState(false);
    const [cancellingAppointment, setCancellingAppointment] = useState<IAppointment | null>(null);
    const { scheduleAppointmentReminder, cancelAppointmentNotifications, sendImmediateNotification } = useNotification();
    const {
        refreshing,
        appointments,
        loadingAppointments,
        onRefresh,
        fetchAppointments
    } = useAppointments();

    // Filter and sort appointments
    const filteredAppointments = useMemo(() => {
        const filtered = appointments.filter(appointment => {
            if (activeTab === 'upcoming') {
                return ['scheduled', 'confirmed'].includes(appointment.status);
            } else {
                return ['completed', 'cancelled', 'no_show'].includes(appointment.status);
            }
        });

        return filtered.sort((a, b) => {
            const dateA = new Date(`${a.appointmentDate}T${a.appointmentTime}`);
            const dateB = new Date(`${b.appointmentDate}T${b.appointmentTime}`);

            if (activeTab === 'upcoming') {
                return dateA.getTime() - dateB.getTime();
            } else {
                return dateB.getTime() - dateA.getTime();
            }
        });
    }, [appointments, activeTab]);

    const handleEditAppointment = (appointment: IAppointment) => {
        setEditingAppointment(appointment);
        setEditModalVisible(true);
    };
    useEffect(() => {
        const upcomingAppointments = appointments.filter(appointment =>
            ['scheduled', 'confirmed'].includes(appointment.status)
        );

        // Lên lịch thông báo cho tất cả lịch hẹn sắp tới
        upcomingAppointments.forEach(async (appointment) => {
            await scheduleAppointmentReminder(appointment);
        });
    }, [appointments]);
    const handleCancelAppointment = (appointment: IAppointment) => {
        setCancellingAppointment(appointment);
        setCancelModalVisible(true);
    };

    const handleShowResult = (appointment: IAppointment) => {
        setSelectedAppointment(appointment);
        setModalVisible(true);
    };



    const handleAppointmentUpdated = () => {
        setEditModalVisible(false);
        fetchAppointments();
    };

    const handleAppointmentCancelled = async () => {
        setCancelModalVisible(false);

        if (cancellingAppointment) {
            try {
                // Hủy tất cả thông báo của lịch này ngay lập tức
                await cancelAppointmentNotifications(String(cancellingAppointment.id));

                // Gửi thông báo xác nhận đã hủy
                await sendImmediateNotification(
                    '🗑️ Đã hủy lịch khám',
                    `Lịch khám với ${cancellingAppointment.Doctor?.fullName} đã được hủy. Tất cả thông báo nhắc nhở đã được gỡ bỏ.`
                );


            } catch (error) {
                console.error('❌ Lỗi khi hủy thông báo:', error);
            }
        }

        fetchAppointments();
    };

    return (
        <SafeAreaView style={styles.container}>
            <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#4ECDC4']}
                        tintColor="#4ECDC4"
                    />
                }
                contentContainerStyle={[
                    styles.scrollContent,
                    filteredAppointments.length === 0 && styles.emptyScrollContent
                ]}
            >

                {filteredAppointments.length > 0 ? (
                    filteredAppointments.map((appointment) => (
                        <AppointmentCard
                            key={appointment.id}
                            appointment={appointment}
                            onEdit={handleEditAppointment}
                            onCancel={handleCancelAppointment}
                            onShowResult={handleShowResult}

                        />
                    ))
                ) : (
                    <EmptyState activeTab={activeTab} />
                )}
            </ScrollView>

            {/* Modals */}
            <ExaminationResultModal
                visible={modalVisible}
                appointment={selectedAppointment}
                onClose={() => setModalVisible(false)}
            />

            <EditAppointmentModal
                visible={editModalVisible}
                appointment={editingAppointment}
                onClose={() => setEditModalVisible(false)}
                onSuccess={handleAppointmentUpdated}
            />

            <CancelAppointmentModal
                visible={cancelModalVisible}
                appointment={cancellingAppointment}
                onClose={() => setCancelModalVisible(false)}
                onSuccess={handleAppointmentCancelled}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    emptyScrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
});

export default AppointmentsScreen;