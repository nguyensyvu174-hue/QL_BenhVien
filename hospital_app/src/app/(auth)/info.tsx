// app/(auth)/info.tsx
import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Image,
} from 'react-native';
import { Formik } from 'formik';
import { updatePatientInfoValidationSchema } from '@/utils/validate.schema';
import CustomInput from '@/components/CustomInput';
import CustomButton from '@/components/CustomButton';
import LoadingSpinner from '@/components/LoadingSpinner';
import { patientAPI } from "@/utils/api"
import Toast from "react-native-root-toast"
import { APP_COLOR } from "@/utils/constant"
import { router } from 'expo-router';
import { useCurrentApp } from "@/context/app.context"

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
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 16,
        marginTop: 8,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    halfInput: {
        width: '48%',
    },
    footer: {
        alignItems: 'center',
        marginTop: 20,
    },
    footerText: {
        color: '#666',
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 16,
    },
});

const InfoScreen = () => {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const { appState, setAppState } = useCurrentApp();

    // Các options cho select
    const genderOptions = [
        { label: 'Nam', value: 'male' },
        { label: 'Nữ', value: 'female' },
        { label: 'Khác', value: 'other' }
    ];

    const bloodTypeOptions = [
        { label: 'A+', value: 'A+' },
        { label: 'A-', value: 'A-' },
        { label: 'B+', value: 'B+' },
        { label: 'B-', value: 'B-' },
        { label: 'AB+', value: 'AB+' },
        { label: 'AB-', value: 'AB-' },
        { label: 'O+', value: 'O+' },
        { label: 'O-', value: 'O-' },
        { label: 'Không rõ', value: 'unknown' }
    ];

    const allergyOptions = [
        { label: 'Không có', value: 'none' },
        { label: 'Thuốc kháng sinh', value: 'antibiotics' },
        { label: 'Penicillin', value: 'penicillin' },
        { label: 'Aspirin', value: 'aspirin' },
        { label: 'Thức ăn (hải sản, đậu phộng...)', value: 'food' },
        { label: 'Phấn hoa', value: 'pollen' },
        { label: 'Bụi', value: 'dust' },
        { label: 'Khác', value: 'other' }
    ];

    const initialRegisterValues: any = {
        fullName: '',
        email: appState?.userData?.email || '',
        gender: '',
        dateOfBirth: '',
        phoneNumber: '',
        address: '',
        identificationNumber: '',
        insuranceNumber: '',
        emergencyContact: '',
        emergencyPhone: '',
        bloodType: '',
        allergies: '',
        medicalHistory: '',
    };

    const handleCreatePatient = async (
        fullName: string,
        gender: string,
        dateOfBirth: string,
        phoneNumber: string,
        address: string,
        identificationNumber: string,
        insuranceNumber: string,
        emergencyContact: string,
        emergencyPhone: string,
        bloodType: string,
        allergies: string,
        medicalHistory: string
    ) => {
        try {
            setIsLoading(true);
            const email = appState?.userData?.email;
            const res = await patientAPI(
                fullName,
                email,
                gender,
                dateOfBirth,
                phoneNumber,
                address,
                identificationNumber,
                insuranceNumber,
                emergencyContact,
                emergencyPhone,
                bloodType,
                allergies,
                medicalHistory
            );

            if (res.data) {
                setAppState((prevState: any) => ({
                    ...prevState,
                    userData: {
                        ...prevState.userData,
                        profileId: res.data?.id,  // ✅ cú pháp đúng
                    },
                    patient: res.data
                }));
                router.replace("/(tabs)");
            } else {
                const m = Array.isArray(res.message) ? res.message[0] : res.message;
                Toast.show(m, {
                    duration: Toast.durations.LONG,
                    textColor: "white",
                    backgroundColor: APP_COLOR.ORANGE,
                    opacity: 1
                });
            }
        } catch (error) {
            console.log(">>> check error: ", error);
            Toast.show('Có lỗi xảy ra, vui lòng thử lại', {
                duration: Toast.durations.LONG,
                textColor: "white",
                backgroundColor: APP_COLOR.ORANGE,
            });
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
                    <Text style={styles.title}>Thông Tin Của Bạn</Text>
                    <Text style={styles.subtitle}>Chào mừng bạn đến với TcApp</Text>
                </View>

                <Formik
                    initialValues={initialRegisterValues}
                    validationSchema={updatePatientInfoValidationSchema}
                    onSubmit={(values) => handleCreatePatient(
                        values.fullName,
                        values.gender,
                        values.dateOfBirth,
                        values.phoneNumber,
                        values.address,
                        values.identificationNumber,
                        values.insuranceNumber,
                        values.emergencyContact,
                        values.emergencyPhone,
                        values.bloodType,
                        values.allergies,
                        values.medicalHistory
                    )}
                >
                    {({
                        handleChange,
                        handleBlur,
                        handleSubmit,
                        values,
                        errors,
                        touched,
                        isValid,
                        dirty,
                        setFieldValue
                    }) => (
                        <View style={styles.form}>
                            {/* Basic Information */}
                            <Text style={styles.sectionTitle}>Thông tin cơ bản</Text>

                            <CustomInput
                                placeholder="Họ và tên"
                                value={values.fullName}
                                onChangeText={handleChange('fullName')}
                                onBlur={handleBlur('fullName')}
                                icon="person-outline"
                                error={errors.fullName}
                                touched={touched.fullName}
                            />

                            <CustomInput
                                placeholder="Email"
                                value={appState?.userData?.email}
                                editable={false}
                                icon="mail-outline"
                            />

                            {/* Personal Information */}
                            <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>

                            <View style={styles.row}>
                                <View style={styles.halfInput}>
                                    <CustomInput
                                        placeholder="Giới tính"
                                        value={values.gender}
                                        onValueChange={(value) => setFieldValue('gender', value)}
                                        icon="person-outline"
                                        error={errors.gender}
                                        touched={touched.gender}
                                        type="select"
                                        options={genderOptions}
                                    />
                                </View>
                                <View style={styles.halfInput}>
                                    <CustomInput
                                        placeholder="Ngày sinh"
                                        value={values.dateOfBirth}
                                        onChangeText={handleChange('dateOfBirth')}
                                        onBlur={handleBlur('dateOfBirth')}
                                        icon="calendar-outline"
                                        error={errors.dateOfBirth}
                                        touched={touched.dateOfBirth}
                                    />
                                </View>
                            </View>

                            <CustomInput
                                placeholder="Số điện thoại"
                                value={values.phoneNumber}
                                onChangeText={handleChange('phoneNumber')}
                                onBlur={handleBlur('phoneNumber')}
                                keyboardType="phone-pad"
                                icon="call-outline"
                                error={errors.phoneNumber}
                                touched={touched.phoneNumber}
                            />

                            <CustomInput
                                placeholder="Địa chỉ"
                                value={values.address}
                                onChangeText={handleChange('address')}
                                onBlur={handleBlur('address')}
                                icon="home-outline"
                                error={errors.address}
                                touched={touched.address}
                                multiline
                            />

                            <CustomInput
                                placeholder="Số CMND/CCCD"
                                value={values.identificationNumber}
                                onChangeText={handleChange('identificationNumber')}
                                onBlur={handleBlur('identificationNumber')}
                                icon="card-outline"
                                error={errors.identificationNumber}
                                touched={touched.identificationNumber}
                            />

                            {/* Medical Information */}
                            <Text style={styles.sectionTitle}>Thông tin y tế</Text>

                            <CustomInput
                                placeholder="Số thẻ BHYT"
                                value={values.insuranceNumber}
                                onChangeText={handleChange('insuranceNumber')}
                                onBlur={handleBlur('insuranceNumber')}
                                icon="medkit-outline"
                                error={errors.insuranceNumber}
                                touched={touched.insuranceNumber}
                            />

                            <View style={styles.row}>
                                <View style={styles.halfInput}>
                                    <CustomInput
                                        placeholder="Nhóm máu"
                                        value={values.bloodType}
                                        onValueChange={(value) => setFieldValue('bloodType', value)}
                                        icon="water-outline"
                                        error={errors.bloodType}
                                        touched={touched.bloodType}
                                        type="select"
                                        options={bloodTypeOptions}
                                    />
                                </View>
                                <View style={styles.halfInput}>
                                    <CustomInput
                                        placeholder="Dị ứng"
                                        value={values.allergies}
                                        onValueChange={(value) => setFieldValue('allergies', value)}
                                        icon="warning-outline"
                                        error={errors.allergies}
                                        touched={touched.allergies}
                                        type="select"
                                        options={allergyOptions}
                                    />
                                </View>
                            </View>

                            {/* Emergency Contact */}
                            <Text style={styles.sectionTitle}>Liên hệ khẩn cấp</Text>

                            <CustomInput
                                placeholder="Người liên hệ khẩn cấp"
                                value={values.emergencyContact}
                                onChangeText={handleChange('emergencyContact')}
                                onBlur={handleBlur('emergencyContact')}
                                icon="person-add-outline"
                                error={errors.emergencyContact}
                                touched={touched.emergencyContact}
                            />

                            <CustomInput
                                placeholder="SĐT người liên hệ khẩn cấp"
                                value={values.emergencyPhone}
                                onChangeText={handleChange('emergencyPhone')}
                                onBlur={handleBlur('emergencyPhone')}
                                keyboardType="phone-pad"
                                icon="call-outline"
                                error={errors.emergencyPhone}
                                touched={touched.emergencyPhone}
                            />

                            {/* Medical History */}
                            <CustomInput
                                placeholder="Tiền sử bệnh (nếu có)"
                                value={values.medicalHistory}
                                onChangeText={handleChange('medicalHistory')}
                                onBlur={handleBlur('medicalHistory')}
                                icon="medical-outline"
                                error={errors.medicalHistory}
                                touched={touched.medicalHistory}
                                multiline
                            />

                            <CustomButton
                                title="Xác Nhận"
                                onPress={handleSubmit}
                                loading={isLoading}
                                disabled={!isValid || !dirty}
                            />
                        </View>
                    )}
                </Formik>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Thông tin của bạn sẽ được bảo mật theo
                        <Text style={{ color: '#007AFF' }}> Chính sách bảo mật</Text>
                    </Text>
                </View>
            </ScrollView>

            <LoadingSpinner visible={isLoading} />
        </KeyboardAvoidingView>
    );
};

export default InfoScreen;