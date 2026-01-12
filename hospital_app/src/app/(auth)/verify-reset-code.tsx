// app/(auth)/verify-reset-code.tsx
import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TextInput,
    StyleSheet,
} from 'react-native';
import { verifyResetCodeAPI, resendResetCodeAPI } from '@/utils/api';
import CustomButton from '@/components/CustomButton';
import LoadingSpinner from '@/components/LoadingSpinner';
import Toast from 'react-native-root-toast';
import { APP_COLOR } from '@/utils/constant';
import { router, useLocalSearchParams } from 'expo-router';

const VerifyResetCodeScreen = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [resendLoading, setResendLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    const { email } = useLocalSearchParams();

    const handleCodeChange = (text: string, index: number) => {
        const numericText = text.replace(/[^0-9]/g, '');

        const newCode = [...code];
        newCode[index] = numericText;
        setCode(newCode);

        if (numericText && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }

        if (newCode.every(digit => digit !== '') && index === 5) {
            handleVerify(newCode.join(''));
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async (verificationCode?: string) => {
        const finalCode = verificationCode || code.join('');

        if (finalCode.length !== 6) {
            Toast.show('Vui lòng nhập đủ 6 chữ số', {
                duration: Toast.durations.SHORT,
                backgroundColor: APP_COLOR.ORANGE,
            });
            return;
        }

        setIsLoading(true);
        try {
            const res = await verifyResetCodeAPI(email as string, finalCode);

            if (res.data) {
                Toast.show('Xác thực thành công', {
                    duration: Toast.durations.SHORT,
                    backgroundColor: '#4CAF50',
                });

                router.replace({
                    pathname: '/(auth)/reset-password',
                    params: {

                        email: res.data.email
                    }
                });
            } else {
                Toast.show(res.message || 'Mã xác nhận không hợp lệ', {
                    duration: Toast.durations.LONG,
                    backgroundColor: APP_COLOR.ORANGE,
                });
            }
        } catch (error: any) {
            console.error('Verify code error:', error);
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

    const handleResendCode = async () => {
        if (countdown > 0) return;

        setResendLoading(true);
        try {
            const res = await resendResetCodeAPI(email as string);

            if (res.data) {
                Toast.show('Mã mới đã được gửi', {
                    duration: Toast.durations.SHORT,
                    backgroundColor: '#4CAF50',
                });

                setCountdown(60);
                const timer = setInterval(() => {
                    setCountdown(prev => {
                        if (prev <= 1) {
                            clearInterval(timer);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
            } else {
                Toast.show(res.message || 'Không thể gửi lại mã', {
                    duration: Toast.durations.LONG,
                    backgroundColor: APP_COLOR.ORANGE,
                });
            }
        } catch (error: any) {
            console.error('Resend code error:', error);
            Toast.show(
                error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại',
                {
                    duration: Toast.durations.LONG,
                    backgroundColor: APP_COLOR.ORANGE,
                }
            );
        } finally {
            setResendLoading(false);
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
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >

                    </TouchableOpacity>

                    <Text style={styles.title}>Xác Nhận Mã</Text>
                    <Text style={styles.subtitle}>
                        Mã xác nhận đặt lại mật khẩu đã được gửi đến
                    </Text>
                    <Text style={styles.emailText}>{email}</Text>
                </View>

                <View style={styles.codeContainer}>
                    <Text style={styles.codeLabel}>Nhập mã xác nhận 6 chữ số</Text>
                    <View style={styles.codeInputsContainer}>
                        {code.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={ref => inputRefs.current[index] = ref}
                                style={[
                                    styles.codeInput,
                                    digit && styles.codeInputFilled
                                ]}
                                value={digit}
                                onChangeText={(text) => handleCodeChange(text, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                keyboardType="number-pad"
                                maxLength={1}
                                selectTextOnFocus
                            />
                        ))}
                    </View>
                </View>

                <CustomButton
                    title="Xác Nhận"
                    onPress={() => handleVerify()}
                    loading={isLoading}
                    disabled={code.join('').length !== 6}
                />

                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>
                        Không nhận được mã?
                    </Text>
                    <TouchableOpacity
                        onPress={handleResendCode}
                        disabled={resendLoading || countdown > 0}
                    >
                        <Text style={[
                            styles.resendButton,
                            (resendLoading || countdown > 0) && styles.resendButtonDisabled
                        ]}>
                            {countdown > 0 ? `Gửi lại sau (${countdown}s)` : 'Gửi lại mã'}
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Mã xác nhận có hiệu lực trong 15 phút
                    </Text>
                </View>
            </ScrollView>

            <LoadingSpinner visible={isLoading || resendLoading} />
        </KeyboardAvoidingView>
    );
};

// Styles giữ nguyên như trước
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
    emailText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#007AFF',
        marginTop: 4,
    },
    codeContainer: {
        alignItems: 'center',
        marginBottom: 30,
    },
    codeLabel: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    codeInputsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    codeInput: {
        width: 50,
        height: 60,
        borderWidth: 2,
        borderColor: '#e1e1e1',
        borderRadius: 12,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: 'bold',
        backgroundColor: '#f8f8f8',
    },
    codeInputFilled: {
        borderColor: '#007AFF',
        backgroundColor: '#fff',
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },
    resendText: {
        color: '#666',
        fontSize: 14,
    },
    resendButton: {
        color: '#007AFF',
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 5,
    },
    resendButtonDisabled: {
        color: '#ccc',
    },
    footer: {
        alignItems: 'center',
        marginTop: 30,
    },
    footerText: {
        color: '#666',
        fontSize: 12,
        textAlign: 'center',
    },
});

export default VerifyResetCodeScreen;