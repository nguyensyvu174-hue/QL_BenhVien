import React, { useState, useEffect } from 'react';
import { View, Text, Switch, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
export const NotificationSettings: React.FC = () => {
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);
    const [reminderEnabled, setReminderEnabled] = useState(true);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkNotificationStatus();
    }, []);

    const checkNotificationStatus = async () => {

        try {
            // 🧩 Kiểm tra nếu đang chạy trong Expo Go hoặc máy ảo
            if (Constants.appOwnership === 'expo' || !Device.isDevice) {
                console.log('📵 Đang chạy trong Expo Go hoặc máy ảo → bỏ qua kiểm tra notification');
                setNotificationsEnabled(false);
                setLoading(false);
                return;
            }
            const { status } = await Notifications.getPermissionsAsync();
            setNotificationsEnabled(status === 'granted');
        } catch (error) {
            console.error('Error checking notification status:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleNotifications = async (value: boolean) => {

        try {
            if (Constants.appOwnership === 'expo' || !Device.isDevice) {
                Alert.alert(
                    'Không hỗ trợ trên máy ảo',
                    'Tính năng thông báo chỉ hoạt động trên thiết bị thật hoặc khi bạn build app.'
                );
                return;
            }
            if (value) {
                const { status } = await Notifications.requestPermissionsAsync();
                setNotificationsEnabled(status === 'granted');

                if (status !== 'granted') {
                    Alert.alert(
                        'Thông báo bị tắt',
                        'Vui lòng bật thông báo trong cài đặt để nhận nhắc lịch khám',
                        [
                            { text: 'Đóng', style: 'cancel' },
                        ]
                    );
                }
            } else {
                setNotificationsEnabled(false);
                Alert.alert(
                    'Tắt thông báo',
                    'Bạn sẽ không nhận được thông báo nhắc lịch khám. Bạn có chắc chắn?',
                    [
                        { text: 'Hủy', style: 'cancel' },
                        {
                            text: 'Tắt',
                            style: 'destructive',
                            onPress: () => {
                                // Có thể thêm logic để hủy tất cả thông báo đã lên lịch
                            }
                        },
                    ]
                );
            }
        } catch (error) {
            console.error('Error toggling notifications:', error);
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <Text>Đang tải...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="notifications-outline" size={20} color="#007AFF" />
                    </View>
                    <View style={styles.settingText}>
                        <Text style={styles.settingTitle}>Thông báo lịch khám</Text>
                        <Text style={styles.settingDescription}>
                            Nhận thông báo nhắc lịch khám
                        </Text>
                    </View>
                </View>
                <Switch
                    value={notificationsEnabled}
                    onValueChange={toggleNotifications}
                    trackColor={{ false: '#E5E5EA', true: '#4CD964' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#E5E5EA"
                />
            </View>

            <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="time-outline" size={20} color="#007AFF" />
                    </View>
                    <View style={styles.settingText}>
                        <Text style={styles.settingTitle}>Nhắc lịch tự động</Text>
                        <Text style={styles.settingDescription}>
                            Tự động nhắc trước 1 ngày, 2 giờ và 30 phút
                        </Text>
                    </View>
                </View>
                <Switch
                    value={reminderEnabled && notificationsEnabled}
                    onValueChange={setReminderEnabled}
                    disabled={!notificationsEnabled}
                    trackColor={{ false: '#E5E5EA', true: '#4CD964' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#E5E5EA"
                />
            </View>

            {!notificationsEnabled && (
                <View style={styles.warningContainer}>
                    <Ionicons name="warning-outline" size={16} color="#FF9500" />
                    <Text style={styles.warningText}>
                        Thông báo đang bị tắt. Bật lên để nhận nhắc lịch khám.
                    </Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFFFFF',
    },
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F2F2F7',
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    settingText: {
        flex: 1,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '400',
        color: '#1C1C1E',
        marginBottom: 2,
    },
    settingDescription: {
        fontSize: 13,
        color: '#8E8E93',
    },
    warningContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF9E6',
        padding: 12,
        borderRadius: 8,
        margin: 16,
        marginTop: 8,
    },
    warningText: {
        fontSize: 13,
        color: '#FF9500',
        marginLeft: 8,
        flex: 1,
    },
});