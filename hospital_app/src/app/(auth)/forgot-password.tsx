// app/(auth)/forgot-password.tsx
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
import { forgotPasswordAPI } from '@/utils/api';
import CustomInput from '@/components/CustomInput';
import CustomButton from '@/components/CustomButton';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from 'react-native-root-toast';
import { APP_COLOR } from '@/utils/constant';
import { router } from 'expo-router';

const validationSchema = Yup.object().shape({
    email: Yup.string()
        .email('Email không hợp lệ')
        .required('Vui lòng nhập email'),
});

const ForgotPasswordScreen = () => {
    const [isLoading, setIsLoading] = useState(false);

    const handleForgotPassword = async (email: string) => {
        setIsLoading(true);
        try {
            const res = await forgotPasswordAPI(email);

            if (res.data) {
                Toast.show(res.message || 'Mã xác nhận đã được gửi đến email của bạn', {
                    duration: Toast.durations.LONG,
                    textColor: "white",
                    backgroundColor: APP_COLOR.ORANGE,
                });

                // Chuyển đến màn hình nhập mã xác nhận
                router.push({
                    pathname: '/(auth)/verify-reset-code',
                    params: { email }
                });
            } else {
                Toast.show(res.message || 'Có lỗi xảy ra', {
                    duration: Toast.durations.LONG,
                    textColor: "white",
                    backgroundColor: APP_COLOR.ORANGE,
                });
            }
        } catch (error: any) {
            console.error('Forgot password error:', error);
            Toast.show(
                error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại sau',
                {
                    duration: Toast.durations.LONG,
                    textColor: "white",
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
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >

                    </TouchableOpacity>
                    <Image
                        source={{ uri: 'https://img.icons8.com/fluency/96/hospital.png' }}
                        style={styles.logo}
                    />
                    <Text style={styles.title}>Quên Mật Khẩu</Text>
                    <Text style={styles.subtitle}>
                        Nhập email để nhận mã xác nhận đặt lại mật khẩu
                    </Text>
                </View>

                <Formik
                    initialValues={{ email: '' }}
                    validationSchema={validationSchema}
                    onSubmit={(values) => handleForgotPassword(values.email)}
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
                                placeholder="Email đăng ký"
                                value={values.email}
                                onChangeText={handleChange('email')}
                                onBlur={handleBlur('email')}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                icon="mail-outline"
                                error={typeof errors.email === "string" ? errors.email : undefined}
                                touched={typeof touched.email === "boolean" ? touched.email : undefined}
                            />

                            <CustomButton
                                title="Gửi Mã Xác Nhận"
                                onPress={handleSubmit}
                                loading={isLoading}
                                disabled={!isValid || !dirty}
                            />
                        </View>
                    )}
                </Formik>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Mã xác nhận sẽ được gửi đến email của bạn và có hiệu lực trong 15 phút
                    </Text>
                </View>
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
    footer: {
        alignItems: 'center',
        marginTop: 30,
    },
    footerText: {
        color: '#666',
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 16,
        fontStyle: 'italic',
    },
});

export default ForgotPasswordScreen;