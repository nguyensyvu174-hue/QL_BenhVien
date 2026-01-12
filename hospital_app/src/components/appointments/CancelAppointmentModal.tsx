import React, { useState } from 'react';
import {
    Modal,
    View,
    Text,
    ScrollView,
    Pressable,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { getCancelAppoimentdAPI } from '@/utils/api';
import { formatDate, formatTime, commonCancellationReasons } from '@/utils/appointmentUtils';
import Toast from 'react-native-root-toast';

interface CancelAppointmentModalProps {
    visible: boolean;
    appointment: IAppointment | null;
    onClose: () => void;
    onSuccess: () => void;
}

export const CancelAppointmentModal: React.FC<CancelAppointmentModalProps> = ({
    visible,
    appointment,
    onClose,
    onSuccess
}) => {
    const [cancellationReason, setCancellationReason] = useState('');
    const [customReason, setCustomReason] = useState('');
    const [cancelling, setCancelling] = useState(false);

    const handleConfirmCancel = async () => {
        if (!appointment) return;

        // Kiểm tra lý do hủy
        let finalReason = cancellationReason;

        if (cancellationReason === 'Khác...') {
            if (!customReason.trim()) {
                Alert.alert('Lỗi', 'Vui lòng nhập lý do hủy');
                return;
            }
            finalReason = customReason;
        } else if (!cancellationReason) {
            Alert.alert('Lỗi', 'Vui lòng chọn lý do hủy');
            return;
        }

        setCancelling(true);
        try {
            await getCancelAppoimentdAPI(appointment.id, finalReason);

            Toast.show('Hủy lịch hẹn thành công', {
                duration: Toast.durations.SHORT,
                position: Toast.positions.CENTER,
            });

            onSuccess();
            handleClose();
        } catch (error: any) {
            console.log('Cancel appointment error:', error);

            if (error.response && error.response.data && error.response.data.message) {
                Alert.alert('Lỗi', error.response.data.message);
            } else if (error.message) {
                Alert.alert('Lỗi', error.message);
            } else {
                Alert.alert('Lỗi', 'Không thể hủy lịch hẹn');
            }
        } finally {
            setCancelling(false);
        }
    };

    const handleClose = () => {
        setCancellationReason('');
        setCustomReason('');
        onClose();
    };

    const handleReasonSelect = (reason: string) => {
        setCancellationReason(reason);
        if (reason !== 'Khác...') {
            setCustomReason('');
        }
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={handleClose}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Hủy Lịch Hẹn</Text>
                        <Pressable style={styles.closeButton} onPress={handleClose}>
                            <Ionicons name="close" size={24} color="#666" />
                        </Pressable>
                    </View>

                    <ScrollView style={styles.modalBody}>
                        {appointment && (
                            <View style={styles.cancelForm}>
                                <Text style={styles.cancelInfoText}>
                                    Bạn sắp hủy lịch hẹn với{' '}
                                    <Text style={styles.cancelDoctorName}>
                                        {appointment.Doctor?.fullName}
                                    </Text>
                                </Text>
                                <Text style={styles.cancelInfoText}>
                                    Ngày: {formatDate(appointment.appointmentDate)} -{' '}
                                    {formatTime(appointment.appointmentTime)}
                                </Text>

                                <Text style={styles.cancelLabel}>
                                    Lý do hủy <Text style={styles.requiredStar}>*</Text>
                                </Text>

                                <View style={styles.reasonsContainer}>
                                    {commonCancellationReasons.map((reason, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={[
                                                styles.reasonButton,
                                                cancellationReason === reason && styles.reasonButtonSelected
                                            ]}
                                            onPress={() => handleReasonSelect(reason)}
                                        >
                                            <Ionicons
                                                name={cancellationReason === reason ? "radio-button-on" : "radio-button-off"}
                                                size={20}
                                                color={cancellationReason === reason ? "#4ECDC4" : "#666"}
                                            />
                                            <Text style={[
                                                styles.reasonText,
                                                cancellationReason === reason && styles.reasonTextSelected
                                            ]}>
                                                {reason}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {cancellationReason === 'Khác...' && (
                                    <View style={styles.customReasonContainer}>
                                        <Text style={styles.customReasonLabel}>
                                            Vui lòng nhập lý do cụ thể <Text style={styles.requiredStar}>*</Text>
                                        </Text>
                                        <TextInput
                                            style={styles.customReasonInput}
                                            placeholder="Nhập lý do hủy lịch hẹn..."
                                            value={customReason}
                                            onChangeText={setCustomReason}
                                            multiline
                                            numberOfLines={3}
                                            textAlignVertical="top"
                                        />
                                    </View>
                                )}

                                <Text style={styles.cancelNote}>
                                    * Sau khi hủy, lịch hẹn sẽ không thể khôi phục
                                </Text>
                            </View>
                        )}
                    </ScrollView>

                    <View style={styles.modalFooterRow}>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.cancelModalButton]}
                            onPress={handleClose}
                            disabled={cancelling}
                        >
                            <Text style={styles.cancelModalButtonText}>Quay lại</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.modalButton,
                                styles.confirmCancelButton,
                                (!cancellationReason || (cancellationReason === 'Khác...' && !customReason.trim())) &&
                                styles.confirmModalButtonDisabled
                            ]}
                            onPress={handleConfirmCancel}
                            disabled={cancelling || !cancellationReason || (cancellationReason === 'Khác...' && !customReason.trim())}
                        >
                            {cancelling ? (
                                <Text style={styles.confirmModalButtonText}>Đang hủy...</Text>
                            ) : (
                                <Text style={styles.confirmModalButtonText}>Xác nhận hủy</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        padding: 20,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 12,
        width: '100%',
        maxHeight: '80%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    closeButton: {
        padding: 4,
    },
    modalBody: {
        maxHeight: 400,
    },
    modalFooterRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        gap: 12,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelModalButton: {
        backgroundColor: '#F5F5F5',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    confirmCancelButton: {
        backgroundColor: '#FF6B6B',
    },
    confirmModalButtonDisabled: {
        opacity: 0.5,
        backgroundColor: '#ccc',
    },
    cancelModalButtonText: {
        color: '#666',
        fontWeight: 'bold',
    },
    confirmModalButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    cancelForm: {
        padding: 16,
    },
    cancelInfoText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
        lineHeight: 20,
    },
    cancelDoctorName: {
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    cancelLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 16,
        marginBottom: 12,
    },
    requiredStar: {
        color: '#FF6B6B',
    },
    reasonsContainer: {
        marginBottom: 16,
    },
    reasonButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
        marginBottom: 8,
    },
    reasonButtonSelected: {
        borderColor: '#4ECDC4',
        backgroundColor: '#F0F9F8',
    },
    reasonText: {
        fontSize: 14,
        color: '#666',
        marginLeft: 12,
        flex: 1,
    },
    reasonTextSelected: {
        color: '#2D6A4F',
        fontWeight: '500',
    },
    customReasonContainer: {
        marginTop: 8,
        marginBottom: 16,
    },
    customReasonLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    customReasonInput: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        minHeight: 80,
        textAlignVertical: 'top',
    },
    cancelNote: {
        fontSize: 12,
        color: '#FF6B6B',
        fontStyle: 'italic',
        textAlign: 'center',
        marginTop: 8,
    },
});