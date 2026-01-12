// app/(auth)/reset-password.tsx
// app/(auth)/reset-password.tsx
import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
    StyleSheet,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { resetPasswordAPI } from '@/utils/api';
import CustomInput from '@/components/CustomInput';
import CustomButton from '@/components/CustomButton';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from 'react-native-root-toast';
import { APP_COLOR } from '@/utils/constant';
import { router, useLocalSearchParams } from 'expo-router';

const validationSchema = Yup.object().shape({
    newPassword: Yup.string()
        .min(6, 'Mật khẩu phải có ít nhất 6 ký tự')
        .required('Vui lòng nhập mật khẩu mới'),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('newPassword')], 'Mật khẩu xác nhận không khớp')
        .required('Vui lòng xác nhận mật khẩu'),
});

const ResetPasswordScreen = () => {
    const [isLoading, setIsLoading] = useState(false);
    const { email } = useLocalSearchParams();

    const handleResetPassword = async (newPassword: string) => {


        setIsLoading(true);
        try {
            const res = await resetPasswordAPI(email as string, newPassword);

            if (res.success) {
                Toast.show('Đặt lại mật khẩu thành công', {
                    duration: Toast.durations.LONG,
                    backgroundColor: '#4CAF50',
                });

                // Chuyển về màn hình đăng nhập
                router.replace('/(auth)/authUser');
            } else {
                Toast.show(res.message || 'Có lỗi xảy ra', {
                    duration: Toast.durations.LONG,
                    backgroundColor: APP_COLOR.ORANGE,
                });
            }
        } catch (error: any) {
            console.error('Reset password error:', error);
            Toast.show(
                error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại',
                {
                    duration: Toast.durations.LONG,
                    backgroundColor: APP_COLOR.ORANGE,
                }
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>

                    <Image
                        source={{ uri: 'https://img.icons8.com/fluency/96/hospital.png' }}
                        style={styles.logo}
                    />
                    <Text style={styles.title}>Đặt Lại Mật Khẩu</Text>
                    <Text style={styles.subtitle}>
                        Vui lòng nhập mật khẩu mới cho tài khoản của bạn
                    </Text>
                    {email && (
                        <Text >{email}</Text>
                    )}
                </View>

                <Formik
                    initialValues={{ newPassword: '', confirmPassword: '' }}
                    validationSchema={validationSchema}
                    onSubmit={(values) => handleResetPassword(values.newPassword)}
                >
                    {({
                        handleChange,
                        handleBlur,
                        handleSubmit,
                        values,
                        errors,
                        touched,
                        isValid,
                        dirty
                    }) => (
                        <View style={styles.form}>
                            <CustomInput
                                placeholder="Mật khẩu mới"
                                value={values.newPassword}
                                onChangeText={handleChange('newPassword')}
                                onBlur={handleBlur('newPassword')}
                                secureTextEntry
                                icon="lock-closed-outline"
                                error={typeof errors.newPassword === "string" ? errors.newPassword : undefined}
                                touched={typeof touched.newPassword === "boolean" ? touched.newPassword : undefined}
                            />

                            <CustomInput
                                placeholder="Xác nhận mật khẩu mới"
                                value={values.confirmPassword}
                                onChangeText={handleChange('confirmPassword')}
                                onBlur={handleBlur('confirmPassword')}
                                secureTextEntry
                                icon="lock-closed-outline"
                                error={typeof errors.confirmPassword === "string" ? errors.confirmPassword : undefined}
                                touched={typeof touched.confirmPassword === "boolean" ? touched.confirmPassword : undefined}
                            />

                            <CustomButton
                                title="Đặt Lại Mật Khẩu"
                                onPress={handleSubmit}
                                loading={isLoading}
                                disabled={!isValid || !dirty}
                            />
                        </View>
                    )}
                </Formik>
            </ScrollView>

            <LoadingSpinner visible={isLoading} />
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingVertical: 40,
    },
    successContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    backButton: {
        alignSelf: 'flex-start',
        marginBottom: 20,
    },
    backButtonText: {
        color: '#007AFF',
        fontSize: 16,
        fontWeight: '500',
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logo: {
        width: 80,
        height: 80,
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        lineHeight: 22,
    },
    form: {
        width: '100%',
    },
    successIcon: {
        width: 80,
        height: 80,
        marginBottom: 20,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#4CAF50',
        marginBottom: 16,
        textAlign: 'center',
    },
    successText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
    },
});

export default ResetPasswordScreen;