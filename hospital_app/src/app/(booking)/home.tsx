import React, { useContext } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { useBooking } from '@/hooks/useBooking';
import { validateBookingForm } from '@/utils/bookingUtils';
import { DoctorInfoCard } from '@/components/booking/DoctorInfoCard';
import { DateSelector } from '@/components/booking/DateSelector';
import { TimeSlotsGrid } from '@/components/booking/TimeSlotsGrid';
import { PaymentSummary } from '@/components/booking/PaymentSummary';
import { MaterialIcons } from '@expo/vector-icons';
import { useCurrentApp } from '@/context/app.context';

const BookingScreen: React.FC = () => {
    const { doctorId, departmentId } = useLocalSearchParams();
    const { appState } = useCurrentApp();
    const {
        doctor,
        availableSlots,
        bookedSlots,
        loading,
        loadingSlots,
        selectedDate,
        selectedTime,
        showDatePicker,
        patientInfo,
        setSelectedDate,
        setSelectedTime,
        setShowDatePicker,
        setPatientInfo,
        formatDateForDisplay,
        formatTimeSlot,
        isMorningSlot,
        isSlotBooked,
        isSlotAvailable,
        isSlotPassed,
        isSlotSelectable,
        fetchAvailableSlots,
        submitAppointment,
    } = useBooking(doctorId, departmentId);

    const handleDateChange = (event: any, date?: Date) => {
        setShowDatePicker(false);
        if (date) {
            setSelectedDate(date);
        }
    };

    const handleTimeSelect = (time: string) => {
        setSelectedTime(time);
    };

    const handleInputChange = (field: string, value: string) => {
        setPatientInfo(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleBooking = async () => {
        const validationError = validateBookingForm(selectedTime);
        if (validationError) {
            Alert.alert('Thông báo', validationError);
            return;
        }

        if (!doctor) {
            Alert.alert('Lỗi', 'Thông tin bác sĩ không khả dụng');
            return;
        }

        const bookingDetails = {
            doctor: doctor.fullName,
            date: formatDateForDisplay(selectedDate),
            time: formatTimeSlot(selectedTime),
            fee: doctor.consultationFee,
        };

        Alert.alert(
            'Xác nhận đặt lịch',
            `Bạn có chắc chắn muốn đặt lịch khám?\n\n` +
            `Bác sĩ: ${bookingDetails.doctor}\n` +
            `Ngày: ${bookingDetails.date}\n` +
            `Giờ: ${bookingDetails.time}\n` +
            `Phí khám: ${new Intl.NumberFormat('vi-VN').format(bookingDetails.fee)} VND`,
            [
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
                {
                    text: 'Xác nhận',
                    onPress: submitBooking,
                },
            ],
        );
    };

    const submitBooking = async () => {
        const success = await submitAppointment();
        if (success) {
            // Refresh lại danh sách slots sau khi đặt lịch thành công
            fetchAvailableSlots(selectedDate);

            Alert.alert(
                'Thành công',
                'Đặt lịch khám thành công!\nVui lòng đến đúng giờ hẹn.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            router.navigate('/(tabs)');
                        },
                    },
                ],
            );
        } else {
            Alert.alert('Lỗi', 'Không thể đặt lịch. Vui lòng thử lại.');
        }
    };

    // Loading state
    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2E86DE" />
                    <Text style={styles.loadingText}>Đang tải thông tin...</Text>
                </View>
            </SafeAreaView>
        );
    }

    // Error state - doctor not found
    if (!doctor) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <MaterialIcons name="arrow-back" size={24} color="#333" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Đặt lịch khám</Text>
                    <View style={styles.placeholder} />
                </View>
                <View style={styles.errorContainer}>
                    <MaterialIcons name="error" size={64} color="#ff4444" />
                    <Text style={styles.errorText}>Không tìm thấy thông tin bác sĩ</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={() => window.location.reload()}>
                        <Text style={styles.retryButtonText}>Thử lại</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <MaterialIcons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Đặt lịch khám</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Thông tin bác sĩ */}
                <View style={styles.doctorSection}>
                    <Text style={styles.sectionTitle}>Thông tin bác sĩ</Text>
                    <DoctorInfoCard doctor={doctor} />
                </View>

                {/* Chọn ngày */}
                <DateSelector
                    selectedDate={selectedDate}
                    onDateSelect={setSelectedDate}
                    showDatePicker={showDatePicker}
                    onShowDatePicker={setShowDatePicker}
                    onDateChange={handleDateChange}
                    formatDateForDisplay={formatDateForDisplay}
                />

                {/* Chọn giờ */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Chọn khung giờ</Text>
                    <TimeSlotsGrid
                        availableSlots={availableSlots}
                        bookedSlots={bookedSlots}
                        selectedTime={selectedTime}
                        selectedDate={selectedDate}
                        loadingSlots={loadingSlots}
                        onTimeSelect={handleTimeSelect}
                        formatTimeSlot={formatTimeSlot}
                        isMorningSlot={isMorningSlot}
                        isSlotBooked={isSlotBooked}
                        isSlotAvailable={isSlotAvailable}
                        isSlotPassed={isSlotPassed}
                        isSlotSelectable={isSlotSelectable}
                    />
                </View>

                {/* Thông tin thanh toán */}
                <PaymentSummary doctor={doctor} />

                {/* Khoảng trống cho nút đặt lịch */}
                <View style={styles.spacer} />
            </ScrollView>

            {/* Nút đặt lịch cố định ở dưới */}
            <View style={styles.footer}>
                <View style={styles.footerContent}>
                    <View style={styles.priceFooter}>
                        <Text style={styles.totalFooter}>Tổng tiền:</Text>
                        <Text style={styles.priceFooterText}>
                            {new Intl.NumberFormat('vi-VN').format(doctor.consultationFee)} VND
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={[styles.bookButton, !selectedTime && styles.bookButtonDisabled]}
                        onPress={handleBooking}
                        disabled={!selectedTime}>
                        <LinearGradient
                            colors={['#2E86DE', '#1B6DC1']}
                            style={styles.bookButtonGradient}>
                            <Text style={styles.bookButtonText}>Đặt lịch ngay</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 18,
        color: '#ff4444',
        marginTop: 16,
        textAlign: 'center',
    },
    retryButton: {
        marginTop: 20,
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#2E86DE',
        borderRadius: 8,
    },
    retryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    placeholder: {
        width: 32,
    },
    content: {
        flex: 1,
    },
    doctorSection: {
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingVertical: 20,
    },
    section: {
        backgroundColor: '#fff',
        marginTop: 8,
        paddingHorizontal: 16,
        paddingVertical: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
    },
    spacer: {
        height: 100,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    footerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    priceFooter: {
        flex: 1,
    },
    totalFooter: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
    },
    priceFooterText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FF6B35',
    },
    bookButton: {
        flex: 1,
        marginLeft: 16,
    },
    bookButtonGradient: {
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    bookButtonDisabled: {
        opacity: 0.6,
    },
    bookButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default BookingScreen;