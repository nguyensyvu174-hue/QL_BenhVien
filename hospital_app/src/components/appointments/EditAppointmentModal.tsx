import React, { useState } from 'react';
import {
    Modal,
    View,
    Text,
    ScrollView,
    Pressable,
    TouchableOpacity,
    StyleSheet,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { updateAppointmentAPI } from '@/utils/api';
import { formatDate, formatTime, canEditAppointment } from '@/utils/appointmentUtils';
import TimeSlotPicker from '@/components/TimeSlotPicker';
import Toast from 'react-native-root-toast';

interface EditAppointmentModalProps {
    visible: boolean;
    appointment: IAppointment | null;
    onClose: () => void;
    onSuccess: () => void;
}

export const EditAppointmentModal: React.FC<EditAppointmentModalProps> = ({
    visible,
    appointment,
    onClose,
    onSuccess
}) => {
    const [newAppointmentTime, setNewAppointmentTime] = useState('');
    const [updating, setUpdating] = useState(false);

    const handleUpdateAppointment = async () => {
        if (!appointment || !newAppointmentTime) {
            Alert.alert('Lỗi', 'Vui lòng chọn giờ hẹn mới');
            return;
        }

        // Kiểm tra giờ mới có khác giờ cũ không
        if (newAppointmentTime === appointment.appointmentTime) {
            Alert.alert('Thông báo', 'Giờ hẹn mới phải khác giờ hẹn hiện tại');
            return;
        }

        // Kiểm tra có thể sửa lịch hẹn
        if (!canEditAppointment(appointment)) {
            Alert.alert(
                'Không thể sửa',
                'Chỉ có thể sửa lịch hẹn trước 24 giờ so với giờ hẹn và lịch phải ở trạng thái "Đã đặt" hoặc "Đã xác nhận"',
                [{ text: 'Đóng' }]
            );
            return;
        }

        setUpdating(true);
        try {
            const updateData = {
                patientId: appointment.patientId,
                doctorId: appointment.doctorId,
                departmentId: appointment.departmentId,
                appointmentDate: appointment.appointmentDate,
                appointmentTime: newAppointmentTime
            };

            const response = await updateAppointmentAPI(appointment.id, updateData);

            if (response.appointment && response.message) {
                Toast.show(response.message, {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.CENTER,
                });
            } else {
                Toast.show('Cập nhật giờ hẹn thành công', {
                    duration: Toast.durations.SHORT,
                    position: Toast.positions.CENTER,
                });
            }

            onSuccess();
            onClose();
            setNewAppointmentTime('');
        } catch (error: any) {
            console.log('Update appointment error:', error);

            if (error.response && error.response.data && error.response.data.message) {
                Alert.alert('Lỗi', error.response.data.message);
            } else if (error.message) {
                Alert.alert('Lỗi', error.message);
            } else {
                Alert.alert('Lỗi', 'Không thể cập nhật lịch hẹn');
            }
        } finally {
            setUpdating(false);
        }
    };

    const handleClose = () => {
        setNewAppointmentTime('');
        onClose();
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
                        <Text style={styles.modalTitle}>Sửa Giờ Hẹn</Text>
                        <Pressable style={styles.closeButton} onPress={handleClose}>
                            <Ionicons name="close" size={24} color="#666" />
                        </Pressable>
                    </View>

                    <ScrollView style={styles.modalBody}>
                        {appointment && (
                            <View style={styles.editForm}>
                                <Text style={styles.editLabel}>Bác sĩ:</Text>
                                <Text style={styles.editValue}>
                                    {appointment.Doctor?.fullName}
                                </Text>

                                <Text style={styles.editLabel}>Ngày hẹn:</Text>
                                <Text style={styles.editValue}>
                                    {formatDate(appointment.appointmentDate)}
                                </Text>

                                <Text style={styles.editLabel}>Giờ hẹn hiện tại:</Text>
                                <Text style={styles.editValue}>
                                    {formatTime(appointment.appointmentTime)}
                                </Text>

                                <Text style={styles.editLabel}>Giờ hẹn mới:</Text>

                                <TimeSlotPicker
                                    doctorId={appointment.doctorId}
                                    appointmentDate={appointment.appointmentDate}
                                    currentTime={appointment.appointmentTime}
                                    onTimeSelect={(time) => setNewAppointmentTime(time)}
                                />

                                <Text style={styles.editNote}>
                                    * Chỉ có thể sửa giờ hẹn trước 24 giờ so với lịch hẹn
                                </Text>

                                {newAppointmentTime && newAppointmentTime !== appointment.appointmentTime && (
                                    <View style={styles.selectedTimeContainer}>
                                        <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                                        <Text style={styles.selectedTimeText}>
                                            Giờ hẹn mới: {formatTime(newAppointmentTime)}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        )}
                    </ScrollView>

                    <View style={styles.modalFooterRow}>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.cancelModalButton]}
                            onPress={handleClose}
                            disabled={updating}
                        >
                            <Text style={styles.cancelModalButtonText}>Hủy</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.modalButton,
                                styles.confirmModalButton,
                                (!newAppointmentTime || newAppointmentTime === appointment?.appointmentTime) && styles.confirmModalButtonDisabled
                            ]}
                            onPress={handleUpdateAppointment}
                            disabled={updating || !newAppointmentTime || newAppointmentTime === appointment?.appointmentTime}
                        >
                            {updating ? (
                                <Text style={styles.confirmModalButtonText}>Đang cập nhật...</Text>
                            ) : (
                                <Text style={styles.confirmModalButtonText}>Cập nhật</Text>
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
    confirmModalButton: {
        backgroundColor: '#4ECDC4',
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
    editForm: {
        padding: 16,
    },
    editLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#666',
        marginBottom: 4,
    },
    editValue: {
        fontSize: 16,
        color: '#333',
        marginBottom: 16,
    },
    editNote: {
        fontSize: 12,
        color: '#FF6B6B',
        fontStyle: 'italic',
        marginTop: 8,
    },
    selectedTimeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E8F5E8',
        padding: 12,
        borderRadius: 8,
        marginTop: 12,
    },
    selectedTimeText: {
        color: '#2E6A4F',
        fontWeight: '600',
        marginLeft: 8,
    },
});