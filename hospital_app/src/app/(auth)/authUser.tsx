import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    Image,
    StyleSheet,
} from 'react-native';
import { Formik } from 'formik';
import { loginValidationSchema, registerValidationSchema } from '@/utils/validate.schema';
import CustomInput from '@/components/CustomInput';
import CustomButton from '@/components/CustomButton';
import LoadingSpinner from '@/components/LoadingSpinner';
import { loginAPI, registerAPI, uploadAvatarAPI, uploadAvatarRegisterAPI } from "@/utils/api"
import Toast from "react-native-root-toast"
import { APP_COLOR } from "@/utils/constant"
import { router } from 'expo-router';
import { useCurrentApp } from "@/context/app.context"
import AsyncStorage from "@react-native-async-storage/async-storage"
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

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
    },
    form: {
        width: '100%',
    },
    inputWrapper: {
        marginBottom: 16,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f8f8',
        borderWidth: 1,
        borderColor: '#e1e1e1',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 56,
    },
    inputError: {
        borderColor: '#ff3b30',
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#1a1a1a',
        height: '100%',
    },
    errorText: {
        color: '#ff3b30',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 8,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 24,
    },
    forgotPasswordText: {
        color: '#007AFF',
        fontSize: 14,
        fontWeight: '500',
    },
    button: {
        backgroundColor: '#007AFF',
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#007AFF',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    buttonDisabled: {
        backgroundColor: '#ccc',
        shadowOpacity: 0,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    secondaryButtonText: {
        color: '#007AFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#e1e1e1',
    },
    dividerText: {
        marginHorizontal: 16,
        color: '#666',
        fontSize: 14,
    },
    socialContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    socialButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8f8f8',
        borderWidth: 1,
        borderColor: '#e1e1e1',
        borderRadius: 12,
        paddingVertical: 12,
        marginHorizontal: 6,
    },
    socialIcon: {
        width: 20,
        height: 20,
        marginRight: 8,
    },
    socialText: {
        color: '#1a1a1a',
        fontSize: 14,
        fontWeight: '500',
    },
    switchContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    switchText: {
        color: '#666',
        fontSize: 14,
    },
    switchButton: {
        color: '#007AFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    footer: {
        alignItems: 'center',
    },
    footerText: {
        color: '#666',
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 16,
    },
    footerLink: {
        color: '#007AFF',
        fontWeight: '500',
    },
    // Avatar Section Styles
    avatarSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#007AFF',
        marginBottom: 16,
        textTransform: 'uppercase',
        alignSelf: 'flex-start',
    },
    avatarContainer: {
        alignItems: 'center',
    },
    avatarWrapper: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#F2F2F7',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 50,
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#E5E5EA',
    },
    editIcon: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: '#007AFF',
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    avatarText: {
        fontSize: 14,
        color: '#8E8E93',
        textAlign: 'center',
    },
    avatarHint: {
        fontSize: 12,
        color: '#FF9500',
        textAlign: 'center',
        marginTop: 4,
        fontStyle: 'italic',
    },
});

const AuthScreen = () => {
    const [isLogin, setIsLogin] = useState<boolean>(true);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const { setAppState } = useCurrentApp();

    // State cho avatar
    const [selectedImage, setSelectedImage] = useState<any>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    const initialLoginValues: any = {
        email: '',
        password: '',
    };

    const initialRegisterValues: any = {
        fullName: '',
        email: '',
        password: '',
        avatar: null,
    };

    const requestPermission = async () => {
        if (Platform.OS !== 'web') {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Cần quyền truy cập', 'Cần quyền truy cập thư viện ảnh để chọn ảnh đại diện');
                return false;
            }
        }
        return true;
    };

    const pickImage = async () => {
        const hasPermission = await requestPermission();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.7,
                base64: false,
            });

            if (!result.canceled && result.assets && result.assets[0]) {
                const selectedImage = result.assets[0];
                setSelectedImage(selectedImage);
                setAvatarPreview(selectedImage.uri);
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Lỗi', 'Không thể chọn ảnh');
        }
    };

    const takePhoto = async () => {
        const hasPermission = await requestPermission();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.7,
                base64: false,
            });

            if (!result.canceled && result.assets && result.assets[0]) {
                const selectedImage = result.assets[0];
                setSelectedImage(selectedImage);
                setAvatarPreview(selectedImage.uri);
            }
        } catch (error) {
            console.error('Error taking photo:', error);
            Alert.alert('Lỗi', 'Không thể chụp ảnh');
        }
    };

    const showImagePickerOptions = () => {
        Alert.alert(
            'Chọn ảnh đại diện',
            'Bạn muốn chọn ảnh từ đâu?',
            [
                {
                    text: 'Chụp ảnh mới',
                    onPress: takePhoto
                },
                {
                    text: 'Chọn từ thư viện',
                    onPress: pickImage
                },
                {
                    text: 'Hủy',
                    style: 'cancel'
                }
            ]
        );
    };

    const uploadImage = async (image: any) => {
        try {
            // Tạo FormData

            const formData = new FormData();

            // Tạo unique file name
            const fileName = `avatar_${Date.now()}.jpg`;

            // Append file với đúng format
            formData.append('avatar', {
                uri: image.uri,
                type: 'image/jpeg',
                name: fileName,
            } as any);

            // Gọi API upload avatar
            const response = await uploadAvatarRegisterAPI(formData);


            if (response.success) {
                return response.data.avatar; // Trả về URL avatar mới
            } else {
                throw new Error('Upload failed');
            }
        } catch (error: any) {
            console.error('Upload error:', error);
            throw new Error(error.response?.data?.message || 'Không thể tải ảnh lên');
        }
    };

    const handleLogin = async (email: string, password: string, resetForm: () => void) => {
        setIsLoading(true);
        try {
            const res = await loginAPI(email, password);

            if (res.data) {
                await AsyncStorage.setItem("access_token", res.data.token);


                if (!res.data.patient) {
                    setAppState(res.data);
                    router.replace('/(auth)/info')
                } else {
                    setAppState((prevState: any) => ({
                        ...prevState,
                        userData: res.data?.userData,
                        patient: res.data?.patient.patient
                    }));
                    router.replace("/(tabs)");
                }

            } else {
                const m = Array.isArray(res.message)
                    ? res.message[0] : res.message;

                Toast.show(m, {
                    duration: Toast.durations.LONG,
                    textColor: "white",
                    backgroundColor: APP_COLOR.ORANGE,
                    opacity: 1
                });

                if (res.statusCode === 400) {
                    router.replace({
                        pathname: "/(auth)/verify",
                        params: { email: email, isLogin: 1 }
                    })
                }
            }
        } catch (error) {
            console.log(">>> check error: ", error)
        } finally {
            setIsLoading(false);
        }
    }

    const handleRegister = async (values: any, resetForm: () => void) => {
        setIsLoading(true);
        try {
            let avatarUrl = null;

            // Nếu có ảnh được chọn, upload ảnh trước
            if (selectedImage) {
                const res = await uploadImage(selectedImage);
                avatarUrl = res
            }


            // Gọi API đăng ký với avatar URL
            const res = await registerAPI(values.email, values.password, values.fullName, avatarUrl);

            if (res.user) {
                // Reset form và state ảnh
                resetForm();
                setSelectedImage(null);
                setAvatarPreview(null);

                router.replace({
                    pathname: "/(auth)/verify",
                    params: { email: values.email }
                })

            } else {
                const m = Array.isArray(res.message)
                    ? res.message[0] : res.message;

                Toast.show(m, {
                    duration: Toast.durations.LONG,
                    textColor: "white",
                    backgroundColor: APP_COLOR.ORANGE,
                    opacity: 1
                });
            }
        } catch (error: any) {
            console.log(">>> check error: ", error);
            Alert.alert('Lỗi', error.message || 'Có lỗi xảy ra khi đăng ký');
        } finally {
            setIsLoading(false);
        }
    }

    const toggleAuthMode = () => {
        // Reset avatar state khi chuyển đổi giữa đăng nhập và đăng ký
        setSelectedImage(null);
        setAvatarPreview(null);
        setIsLogin(!isLogin);
    };

    // Component hiển thị phần chọn avatar
    const AvatarSection = () => (
        <View style={styles.avatarSection}>

            <View style={styles.avatarContainer}>
                <TouchableOpacity
                    style={styles.avatarWrapper}
                    onPress={showImagePickerOptions}
                    disabled={isLoading}
                >
                    {avatarPreview ? (
                        <Image
                            source={{ uri: avatarPreview }}
                            style={styles.avatarImage}
                        />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Ionicons name="person" size={32} color="#8E8E93" />
                        </View>
                    )}

                    {/* Edit icon */}
                    <View style={styles.editIcon}>
                        <Ionicons name="camera" size={14} color="#FFFFFF" />
                    </View>
                </TouchableOpacity>

                <Text style={styles.avatarText}>
                    {avatarPreview ? 'Ảnh đã chọn' : 'Chạm để chọn ảnh'}
                </Text>
                {avatarPreview && (
                    <Text style={styles.avatarHint}>
                        Ảnh sẽ được lưu khi bạn nhấn "Đăng Ký"
                    </Text>
                )}
            </View>
        </View>
    );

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
                    <Image
                        source={{ uri: 'https://img.icons8.com/fluency/96/hospital.png' }}
                        style={styles.logo}
                    />
                    <Text style={styles.title}>
                        {isLogin ? 'Đăng Nhập' : 'Đăng Ký'}
                    </Text>
                    <Text style={styles.subtitle}>
                        {isLogin
                            ? 'Chào mừng quay trở lại'
                            : 'Tạo tài khoản mới'
                        }
                    </Text>
                </View>

                {/* Form */}
                <Formik
                    initialValues={isLogin ? initialLoginValues : initialRegisterValues}
                    validationSchema={isLogin ? loginValidationSchema : registerValidationSchema}
                    onSubmit={isLogin ?
                        (values, { resetForm }) => handleLogin(values.email, values.password, resetForm) :
                        (values, { resetForm }) => handleRegister(values, resetForm)
                    }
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
                            {/* Hiển thị phần chọn avatar khi đăng ký */}
                            {!isLogin && <AvatarSection />}

                            {!isLogin && (
                                <CustomInput
                                    placeholder="Họ và tên"
                                    value={values.fullName}
                                    onChangeText={handleChange('fullName')}
                                    onBlur={handleBlur('fullName')}
                                    icon="person-outline"
                                    error={typeof errors.fullName === "string" ? errors.fullName : undefined}
                                    touched={typeof touched.fullName === "boolean" ? touched.fullName : undefined}
                                />
                            )}

                            {isLogin && (
                                <CustomInput
                                    placeholder="Email"
                                    value={values.email}
                                    onChangeText={handleChange('email')}
                                    onBlur={handleBlur('email')}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    icon="mail-outline"
                                    error={typeof errors.email === "string" ? errors.email : undefined}
                                    touched={typeof touched.email === "boolean" ? touched.email : undefined}
                                />
                            )}

                            {isLogin && (
                                <CustomInput
                                    placeholder="Mật khẩu"
                                    value={values.password}
                                    onChangeText={handleChange('password')}
                                    onBlur={handleBlur('password')}
                                    secureTextEntry
                                    icon="lock-closed-outline"
                                    error={typeof errors.password === "string" ? errors.password : undefined}
                                    touched={typeof touched.password === "boolean" ? touched.password : undefined}
                                />
                            )}

                            {!isLogin && (
                                <CustomInput
                                    placeholder="Email"
                                    value={values.email}
                                    onChangeText={handleChange('email')}
                                    onBlur={handleBlur('email')}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    icon="mail-outline"
                                    error={typeof errors.email === "string" ? errors.email : undefined}
                                    touched={typeof touched.email === "boolean" ? touched.email : undefined}
                                />
                            )}

                            {!isLogin && (
                                <CustomInput
                                    placeholder="Mật khẩu"
                                    value={values.password}
                                    onChangeText={handleChange('password')}
                                    onBlur={handleBlur('password')}
                                    secureTextEntry
                                    icon="lock-closed-outline"
                                    error={typeof errors.password === "string" ? errors.password : undefined}
                                    touched={typeof touched.password === "boolean" ? touched.password : undefined}
                                />
                            )}

                            {isLogin && (
                                <TouchableOpacity style={styles.forgotPassword} onPress={() => router.push('/(auth)/forgot-password')}>
                                    <Text style={styles.forgotPasswordText}>
                                        Quên mật khẩu?
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <CustomButton
                                title={isLogin ? 'Đăng Nhập' : 'Đăng Ký'}
                                onPress={handleSubmit}
                                loading={isLoading}
                                disabled={!isValid || !dirty || (isLogin ? false : !values.fullName)}
                            />

                            {/* Divider */}
                            <View style={styles.divider}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>Hoặc</Text>
                                <View style={styles.dividerLine} />
                            </View>

                            {/* Social Login */}
                            <View style={styles.socialContainer}>
                                <TouchableOpacity style={styles.socialButton}>
                                    <Image
                                        source={{ uri: 'https://img.icons8.com/color/48/google-logo.png' }}
                                        style={styles.socialIcon}
                                    />
                                    <Text style={styles.socialText}>Google</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.socialButton}>
                                    <Image
                                        source={{ uri: 'https://img.icons8.com/color/48/facebook.png' }}
                                        style={styles.socialIcon}
                                    />
                                    <Text style={styles.socialText}>Facebook</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Switch Auth Mode */}
                            <View style={styles.switchContainer}>
                                <Text style={styles.switchText}>
                                    {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}
                                </Text>
                                <TouchableOpacity onPress={toggleAuthMode}>
                                    <Text style={styles.switchButton}>
                                        {isLogin ? ' Đăng ký ngay' : ' Đăng nhập'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </Formik>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Bằng việc đăng nhập/đăng ký, bạn đồng ý với
                        <Text style={styles.footerLink}> Điều khoản sử dụng </Text>
                        và
                        <Text style={styles.footerLink}> Chính sách bảo mật</Text>
                    </Text>
                </View>
            </ScrollView>

            <LoadingSpinner visible={isLoading} />
        </KeyboardAvoidingView>
    );
};

export default AuthScreen;