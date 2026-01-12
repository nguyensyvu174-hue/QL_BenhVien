import React, { useState, useCallback, memo } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Alert,
    Image,
    Platform,
    Linking,
    Switch
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCurrentApp } from '@/context/app.context';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificationSettings } from '@/components/NotificationSettings';


// Sử dụng memo để tránh re-render không cần thiết
const SettingSection = memo(({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={styles.sectionContent}>
            {children}
        </View>
    </View>
));

const SettingItem = memo(({
    icon,
    title,
    subtitle,
    onPress,
    showSwitch = false,
    switchValue = false,
    onToggle,
    showArrow = true,
    type = 'default'
}: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    showSwitch?: boolean;
    switchValue?: boolean;
    onToggle?: () => void;
    showArrow?: boolean;
    type?: 'default' | 'danger';
}) => (
    <TouchableOpacity
        style={styles.settingItem}
        onPress={onPress}
        disabled={showSwitch}
    >
        <View style={styles.settingItemLeft}>
            <View style={[
                styles.iconContainer,
                type === 'danger' && styles.dangerIconContainer
            ]}>
                <Ionicons
                    name={icon as any}
                    size={20}
                    color={type === 'danger' ? '#FF3B30' : '#007AFF'}
                />
            </View>
            <View style={styles.settingTextContainer}>
                <Text style={[
                    styles.settingItemTitle,
                    type === 'danger' && styles.dangerText
                ]}>
                    {title}
                </Text>
                {subtitle && (
                    <Text style={styles.settingItemSubtitle}>{subtitle}</Text>
                )}
            </View>
        </View>

        <View style={styles.settingItemRight}>
            {showSwitch && (
                <Switch
                    value={switchValue}
                    onValueChange={onToggle}
                    trackColor={{ false: '#E5E5EA', true: '#4CD964' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#E5E5EA"
                />
            )}
            {showArrow && !showSwitch && (
                <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
            )}
        </View>
    </TouchableOpacity>
));

const SettingScreen = () => {
    const [settings, setSettings] = useState({
        notifications: true,
        biometricLogin: true,
    });

    const { appState, setAppState } = useCurrentApp();

    // Sử dụng useCallback để tránh tạo lại function không cần thiết
    const handleToggle = useCallback((key: keyof typeof settings) => {
        setSettings(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    }, []);

    const handleLogout = useCallback(() => {
        Alert.alert('Đăng xuất', 'Bạn chắc chắn đăng xuất người dùng ?', [
            {
                text: 'Hủy',
                style: 'cancel',
            },
            {
                text: 'Xác nhận',
                onPress: async () => {
                    try {
                        // Clear multiple storage items để tránh memory leak
                        await Promise.all([
                            AsyncStorage.removeItem("access_token"),

                        ]);
                        setAppState(null);
                        router.replace("/(auth)/welcome");
                    } catch (error) {
                        console.error('Logout error:', error);
                        router.replace("/(auth)/welcome");
                    }
                }
            },
        ]);
    }, [setAppState]);

    const handleContactSupport = useCallback(() => {
        Linking.openURL('tel:0337582369');
    }, []);
    const processImageUrl = (imageUrl: any) => {
        if (!imageUrl) return null;



        let processedUrl = imageUrl;

        // Đảm bảo URL có scheme
        if (!processedUrl.startsWith('http')) {
            processedUrl = `http://${processedUrl}`;
        }

        // Xử lý cho development
        if (__DEV__) {
            if (Platform.OS === 'android') {
                // Android emulator - thay localhost bằng 10.0.2.2
                if (processedUrl.includes('localhost:3000')) {
                    processedUrl = processedUrl.replace('localhost:3000', '10.0.2.2:8080');
                }
                if (processedUrl.includes('localhost')) {
                    processedUrl = processedUrl.replace('localhost', '10.0.2.2');
                }
            } else {
                // iOS simulator - giữ localhost nhưng đổi port
                if (processedUrl.includes('localhost:3000')) {
                    processedUrl = processedUrl.replace('localhost:3000', 'localhost:5000');
                }
            }
        }


        return processedUrl;
    };
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Cài đặt</Text>
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                removeClippedSubviews={true} // Cải thiện performance
            >
                {/* Profile Section */}
                <View style={styles.profileSection}>
                    {appState?.userData.avatar ? (
                        <Image
                            source={{ uri: processImageUrl(appState.userData.avatar) }}
                            style={styles.avatar}
                            resizeMode="cover"

                        />
                    ) : (
                        <Ionicons name="person-circle" size={70} color="#E8F5E8" />
                    )}
                    <View style={styles.profileInfo}>
                        <Text style={styles.profileName}>{appState?.userData?.username || 'Người dùng'}</Text>
                        <Text style={styles.profileEmail}>{appState?.userData?.email || ''}</Text>
                        <Text style={styles.profilePhone}>{appState?.patient?.phoneNumber || ''}</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.editProfileButton}
                        onPress={() => router.navigate('/(auth)/UpdatePatientScreen')}
                    >
                        <Ionicons name="create-outline" size={20} color="#007AFF" />
                        <Text style={styles.editProfileText}>Sửa</Text>
                    </TouchableOpacity>
                </View>

                {/* Bảo mật - CHỈ GIỮ LẠI PHẦN NÀY */}
                <SettingSection title="BẢO MẬT">
                    <SettingItem
                        icon="finger-print-outline"
                        title="Đăng nhập sinh trắc học"
                        subtitle="Sử dụng vân tay hoặc khuôn mặt để đăng nhập"
                        showSwitch
                        switchValue={settings.biometricLogin}
                        onToggle={() => handleToggle('biometricLogin')}
                        showArrow={false}
                    />
                    <SettingItem
                        icon="key-outline"
                        title="Đổi mật khẩu"
                        subtitle="Cập nhật mật khẩu mới"
                        onPress={() => router.navigate('/(auth)/ChangePasswordScreen')}
                    />
                    <NotificationSettings />
                </SettingSection>

                {/* Tài khoản - CHỈ GIỮ LẠI ĐĂNG XUẤT */}
                <SettingSection title="TÀI KHOẢN">
                    <SettingItem
                        icon="log-out-outline"
                        title="Đăng xuất"
                        type="danger"
                        onPress={handleLogout}
                    />
                </SettingSection>

                {/* Hỗ trợ - GIỮ LẠI LIÊN HỆ HỖ TRỢ */}
                <SettingSection title="HỖ TRỢ">
                    <SettingItem
                        icon="chatbubble-ellipses-outline"
                        title="Liên hệ hỗ trợ"
                        onPress={handleContactSupport}
                    />
                </SettingSection>

                {/* App Info */}
                <View style={styles.appInfo}>
                    <Text style={styles.appVersion}>Phiên bản 1.0.0</Text>
                    <Text style={styles.appCopyright}>© 2024 Phòng Khám Đa khoa Chính Linh</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5EA',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1C1C1E',
        textAlign: 'center',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    profileSection: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5EA',
    },
    avatar: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginRight: 17,
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1C1C1E',
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
    },
    profilePhone: {
        fontSize: 14,
        color: '#666',
    },
    editProfileButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        backgroundColor: '#F2F2F7',
        borderRadius: 8,
    },
    editProfileText: {
        fontSize: 14,
        color: '#007AFF',
        marginLeft: 4,
        fontWeight: '500',
    },
    section: {
        marginTop: 24,
    },
    avatarImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#8E8E93',
        textTransform: 'uppercase',
        marginBottom: 8,
        paddingHorizontal: 16,
    },
    sectionContent: {
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#E5E5EA',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F2F2F7',
    },
    settingItemLeft: {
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
    dangerIconContainer: {
        backgroundColor: 'rgba(255, 59, 48, 0.1)',
    },
    settingTextContainer: {
        flex: 1,
    },
    settingItemTitle: {
        fontSize: 16,
        color: '#1C1C1E',
        fontWeight: '400',
    },
    dangerText: {
        color: '#FF3B30',
    },
    settingItemSubtitle: {
        fontSize: 13,
        color: '#8E8E93',
        marginTop: 2,
    },
    settingItemRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    appInfo: {
        alignItems: 'center',
        marginTop: 32,
        paddingHorizontal: 16,
    },
    appVersion: {
        fontSize: 14,
        color: '#8E8E93',
        marginBottom: 4,
    },
    appCopyright: {
        fontSize: 12,
        color: '#C7C7CC',
    },
});

export default SettingScreen;