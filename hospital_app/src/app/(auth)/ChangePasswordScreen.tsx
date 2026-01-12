import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { changePasswordAPI } from '@/utils/api'; // Điều chỉnh đường dẫn theo project của bạn
import { useCurrentApp } from '@/context/app.context';
import { router } from 'expo-router';


const ChangePasswordScreen = ({ navigation }: any) => {
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChangePassword = async () => {

        // Validation
        if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
            Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
            return;
        }

        if (formData.newPassword.length < 6) {
            Alert.alert('Lỗi', 'Mật khẩu mới phải có ít nhất 6 ký tự');
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
            return;
        }

        if (formData.currentPassword === formData.newPassword) {
            Alert.alert('Lỗi', 'Mật khẩu mới không được trùng với mật khẩu cũ');
            return;
        }

        setLoading(true);

        try {
            const response = await changePasswordAPI(formData.currentPassword, formData.newPassword);

            if (response.success) {
                Alert.alert(
                    'Thành công',
                    'Đổi mật khẩu thành công',
                    [
                        {
                            text: 'OK',
                            onPress: () => router.back()
                        }
                    ]
                );
            } else {
                Alert.alert('Lỗi', response.message || 'Đổi mật khẩu thất bại');
            }
        } catch (error: any) {
            console.error('Change password error:', error);
            Alert.alert(
                'Lỗi',
                error.response?.data?.message || 'Có lỗi xảy ra khi đổi mật khẩu'
            );
        } finally {
            setLoading(false);
        }
    };

    const PasswordInput = ({
        label,
        value,
        onChangeText,
        showPassword,
        setShowPassword,
        placeholder
    }: {
        label: string;
        value: string;
        onChangeText: (text: string) => void;
        showPassword: boolean;
        setShowPassword: (show: boolean) => void;
        placeholder: string;
    }) => (
        <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{label}</Text>
            <View style={styles.passwordInput}>
                <TextInput
                    style={styles.textInput}
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={!showPassword}
                    placeholder={placeholder}
                    placeholderTextColor="#999"
                    autoCapitalize="none"
                />
                <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => setShowPassword(!showPassword)}
                >
                    <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color="#666"
                    />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Đổi mật khẩu</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.form}>
                    <PasswordInput
                        label="Mật khẩu hiện tại"
                        value={formData.currentPassword}
                        onChangeText={(text) => setFormData(prev => ({ ...prev, currentPassword: text }))}
                        showPassword={showCurrentPassword}
                        setShowPassword={setShowCurrentPassword}
                        placeholder="Nhập mật khẩu hiện tại"
                    />

                    <PasswordInput
                        label="Mật khẩu mới"
                        value={formData.newPassword}
                        onChangeText={(text) => setFormData(prev => ({ ...prev, newPassword: text }))}
                        showPassword={showNewPassword}
                        setShowPassword={setShowNewPassword}
                        placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                    />

                    <PasswordInput
                        label="Xác nhận mật khẩu mới"
                        value={formData.confirmPassword}
                        onChangeText={(text) => setFormData(prev => ({ ...prev, confirmPassword: text }))}
                        showPassword={showConfirmPassword}
                        setShowPassword={setShowConfirmPassword}
                        placeholder="Nhập lại mật khẩu mới"
                    />

                    <View style={styles.passwordRequirements}>
                        <Text style={styles.requirementsTitle}>Yêu cầu mật khẩu:</Text>
                        <Text style={styles.requirement}>• Ít nhất 6 ký tự</Text>
                        <Text style={styles.requirement}>• Không trùng với mật khẩu cũ</Text>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            loading && styles.submitButtonDisabled
                        ]}
                        onPress={handleChangePassword}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.submitButtonText}>Đổi mật khẩu</Text>
                        )}
                    </TouchableOpacity>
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5EA',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1C1C1E',
    },
    placeholder: {
        width: 32,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    form: {
        flex: 1,
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        marginBottom: 8,
    },
    passwordInput: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 8,
        backgroundColor: '#F9F9F9',
    },
    textInput: {
        flex: 1,
        padding: 12,
        fontSize: 16,
        color: '#333',
    },
    eyeButton: {
        padding: 12,
    },
    passwordRequirements: {
        backgroundColor: '#F8F9FA',
        padding: 16,
        borderRadius: 8,
        marginBottom: 20,
    },
    requirementsTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    requirement: {
        fontSize: 13,
        color: '#666',
        marginBottom: 4,
    },
    submitButton: {
        backgroundColor: '#007AFF',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
    },
    submitButtonDisabled: {
        backgroundColor: '#C7C7CC',
    },
    submitButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default ChangePasswordScreen;