import { useEffect, useRef, useState } from 'react';
import { Platform, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { addMinutes, isBefore, format } from 'date-fns';
import Constants from 'expo-constants';

// Chỉ sử dụng local notifications
export const useNotification = () => {
    const [isSupported, setIsSupported] = useState(true);

    useEffect(() => {
        checkNotificationSupport();
    }, []);

    const checkNotificationSupport = async () => {
        try {
            // Kiểm tra xem có phải đang chạy trên Expo Go không
            if (Constants.appOwnership === 'expo') {
                console.warn('Push notifications are not fully supported in Expo Go. Using local notifications only.');
                setIsSupported(false);
                return;
            }

            const { status } = await Notifications.getPermissionsAsync();
            setIsSupported(status === 'granted');
        } catch (error) {
            console.warn('Notification support check failed:', error);
            setIsSupported(false);
        }
    };

    // Cấu hình thông báo
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true, // hiển thị banner
            shouldShowList: true,
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false, // Tắt badge trên iOS
        }),
    });

    // Đăng ký quyền thông báo (chỉ local)
    const requestPermissions = async () => {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        }

        if (Device.isDevice) {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            if (finalStatus !== 'granted') {
                Alert.alert(
                    'Thông báo bị tắt',
                    'Vui lòng bật quyền thông báo trong cài đặt để nhận nhắc lịch khám.',
                    [
                        { text: 'Đóng', style: 'cancel' },
                    ]
                );
                return false;
            }
            return true;
        } else {
            console.warn('Must use physical device for notifications');
            return false;
        }
    };

    // Lên lịch thông báo local
    const scheduleAppointmentReminder = async (appointment: IAppointment) => {
        try {
            const hasPermission = await requestPermissions();
            if (!hasPermission) {
                console.warn('No notification permission granted');
                return;
            }

            const appointmentDateTime = new Date(`${appointment.appointmentDate}T${appointment.appointmentTime}`);

            // Tạo các mốc thời gian nhắc nhở
            const reminderTimes = [
                { minutes: 24 * 60, title: '📅 Nhắc lịch khám ngày mai', body: `Bạn có lịch khám với ${appointment.Doctor?.fullName} vào ngày mai` },
                { minutes: 2 * 60, title: '⏰ Lịch khám sắp tới', body: `Lịch khám với ${appointment.Doctor?.fullName} sẽ diễn ra sau 2 giờ nữa` },
                { minutes: 30, title: '🚨 Lịch khám sắp bắt đầu', body: `Lịch khám với ${appointment.Doctor?.fullName} sẽ bắt đầu sau 30 phút nữa` },
            ];

            for (const reminder of reminderTimes) {
                const triggerTime = addMinutes(appointmentDateTime, -reminder.minutes);

                // Chỉ lên lịch nếu thời gian trigger trong tương lai
                if (isBefore(new Date(), triggerTime)) {
                    await Notifications.scheduleNotificationAsync({
                        content: {
                            title: reminder.title,
                            body: reminder.body,
                            data: {
                                appointmentId: appointment.id,
                                doctorName: appointment.Doctor?.fullName,
                                appointmentDate: appointment.appointmentDate,
                                appointmentTime: appointment.appointmentTime,
                                type: 'reminder'
                            },
                            sound: true,
                        },
                        trigger: {
                            date: triggerTime,
                        } as unknown as Notifications.NotificationTriggerInput,
                    });

                }
            }
        } catch (error) {
            console.error('Error scheduling notification:', error);
        }
    };

    // Hủy thông báo
    const cancelAppointmentNotifications = async (appointmentId: string) => {
        try {
            const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();

            const notificationsToCancel = scheduledNotifications.filter(notification =>
                notification.content.data?.appointmentId === appointmentId
            );

            for (const notification of notificationsToCancel) {
                await Notifications.cancelScheduledNotificationAsync(notification.identifier);
            }


        } catch (error) {
            console.error('Error canceling notifications:', error);
        }
    };

    // Thông báo ngay lập tức
    const sendImmediateNotification = async (title: string, body: string, data?: any) => {
        try {
            const hasPermission = await requestPermissions();
            if (!hasPermission) return;

            await Notifications.scheduleNotificationAsync({
                content: {
                    title,
                    body,
                    data,
                    sound: true,
                },
                trigger: null,
            });
        } catch (error) {
            console.error('Error sending immediate notification:', error);
        }
    };

    return {
        isSupported,
        scheduleAppointmentReminder,
        cancelAppointmentNotifications,
        sendImmediateNotification,
        requestPermissions,
    };
};