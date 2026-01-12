import React from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { usePatientUpdate } from '@/hooks/usePatientUpdate';
import { genderOptions, bloodTypeOptions } from '@/utils/patientUtils';
import { AvatarSection } from '@/components/patient/AvatarSection';
import { FormInput } from '@/components/patient/FormInput';
import { FormSelect } from '@/components/patient/FormSelect';
import { DatePickerField } from '@/components/patient/DatePickerField';

const UpdatePatientScreen: React.FC = () => {
    const {
        loading,
        showDatePicker,
        avatar,
        avatarChanged,
        formData,
        setShowDatePicker,
        handleInputChange,
        handleDateChange,
        handleUpdate,
        showImagePickerOptions,
    } = usePatientUpdate();

    const PersonalInfoSection: React.FC = () => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>THÔNG TIN CÁ NHÂN</Text>

            <FormInput
                label="Tên đăng nhập"
                value={formData.username}
                onChange={(value) => handleInputChange('username', value)}
                placeholder="Nhập tên đăng nhập"
            />

            <FormInput
                label="Họ và tên *"
                value={formData.fullName}
                onChange={(value) => handleInputChange('fullName', value)}
                placeholder="Nhập họ và tên"
            />

            <FormInput
                label="Email *"
                value={formData.email}
                onChange={(value) => handleInputChange('email', value)}
                placeholder="Nhập email"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={false}
                selectTextOnFocus={false}
                style={{ opacity: 0.6 }}
            />

            <FormInput
                label="Số điện thoại *"
                value={formData.phoneNumber}
                onChange={(value) => handleInputChange('phoneNumber', value)}
                placeholder="Nhập số điện thoại"
                keyboardType="phone-pad"
            />

            <DatePickerField
                label="Ngày sinh *"
                value={formData.dateOfBirth}
                showDatePicker={showDatePicker}
                onPress={() => setShowDatePicker(true)}
                onChange={handleDateChange}
            />

            <FormSelect
                label="Giới tính *"
                value={formData.gender}
                onValueChange={(value) => handleInputChange('gender', value)}
                items={genderOptions}
                placeholder={{ label: 'Chọn giới tính', value: null }}
            />

            <FormInput
                label="Địa chỉ"
                value={formData.address}
                onChange={(value) => handleInputChange('address', value)}
                placeholder="Nhập địa chỉ"
                multiline
            />
        </View>
    );

    // const MedicalInfoSection: React.FC = () => (
    //     <View style={styles.section}>
    //         <Text style={styles.sectionTitle}>THÔNG TIN Y TẾ</Text>

    //         <FormInput
    //             label="Số CMND/CCCD"
    //             value={formData.identificationNumber}
    //             onChange={(value) => handleInputChange('identificationNumber', value)}
    //             placeholder="Nhập số CMND/CCCD"
    //             keyboardType="numeric"
    //         />

    //         <FormInput
    //             label="Số thẻ BHYT"
    //             value={formData.insuranceNumber}
    //             onChange={(value) => handleInputChange('insuranceNumber', value)}
    //             placeholder="Nhập số thẻ BHYT"
    //         />

    //         <FormSelect
    //             label="Nhóm máu"
    //             value={formData.bloodType}
    //             onValueChange={(value) => handleInputChange('bloodType', value)}
    //             items={bloodTypeOptions}
    //             placeholder={{ label: 'Chọn nhóm máu', value: null }}
    //         />

    //         <FormInput
    //             label="Dị ứng"
    //             value={formData.allergies}
    //             onChange={(value) => handleInputChange('allergies', value)}
    //             placeholder="Nhập các dị ứng (nếu có)"
    //             multiline
    //         />

    //         <FormInput
    //             label="Tiền sử bệnh"
    //             value={formData.medicalHistory}
    //             onChange={(value) => handleInputChange('medicalHistory', value)}
    //             placeholder="Nhập tiền sử bệnh (nếu có)"
    //             multiline
    //         />
    //     </View>
    // );

    // const EmergencyContactSection: React.FC = () => (
    //     <View style={styles.section}>
    //         <Text style={styles.sectionTitle}>THÔNG TIN LIÊN HỆ KHẨN CẤP</Text>

    //         <FormInput
    //             label="Người liên hệ khẩn cấp"
    //             value={formData.emergencyContact}
    //             onChange={(value) => handleInputChange('emergencyContact', value)}
    //             placeholder="Nhập tên người liên hệ"
    //         />

    //         <FormInput
    //             label="Số điện thoại khẩn cấp"
    //             value={formData.emergencyPhone}
    //             onChange={(value) => handleInputChange('emergencyPhone', value)}
    //             placeholder="Nhập số điện thoại khẩn cấp"
    //             keyboardType="phone-pad"
    //         />
    //     </View>
    // );

    const UpdateButton: React.FC = () => (
        <TouchableOpacity
            style={[styles.updateButton, loading && styles.disabledButton]}
            onPress={handleUpdate}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator color="#FFFFFF" />
            ) : (
                <>
                    <Ionicons name="save-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.updateButtonText}>Cập nhật thông tin</Text>
                </>
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#007AFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Cập nhật thông tin</Text>
                <View style={styles.headerRight} />
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <AvatarSection
                    avatar={avatar}
                    avatarChanged={avatarChanged}
                    loading={loading}
                    onPress={showImagePickerOptions}
                />

                <PersonalInfoSection />
                {/* <MedicalInfoSection />
                <EmergencyContactSection /> */}

                <UpdateButton />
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
    headerRight: {
        width: 32,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 32,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#007AFF',
        marginBottom: 16,
        textTransform: 'uppercase',
    },
    updateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#007AFF',
        padding: 16,
        borderRadius: 12,
        marginTop: 24,
    },
    disabledButton: {
        opacity: 0.6,
    },
    updateButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
});

export default UpdatePatientScreen;