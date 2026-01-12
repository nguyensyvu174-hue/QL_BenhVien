import React, { memo, useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

import {
    processImageUrl,
    formatDate,
    formatTime,
    getStatusColor,
    getStatusText,
    getStatusIcon,
    getPaymentStatusColor,
    getPaymentStatusText,
    canEditAppointment
} from '@/utils/appointmentUtils';
import { CreateReviewForm } from '../reviews/CreateReviewForm';
import { router } from 'expo-router';

interface AppointmentCardProps {
    appointment: IAppointment;
    onEdit: (appointment: IAppointment) => void;
    onCancel: (appointment: IAppointment) => void;
    onShowResult: (appointment: IAppointment) => void;

}

export const AppointmentCard: React.FC<AppointmentCardProps> = memo(({
    appointment,
    onEdit,
    onCancel,
    onShowResult,

}) => {
    const [showCreateForm, setShowCreateForm] = useState(false);
    const handleCreateReview = () => {
        setShowCreateForm(true);
    };
    return (
        <TouchableOpacity style={styles.appointmentCard} onPress={() => router.navigate({
            pathname: '/(booking)/DoctorReviewsScreen',
            params: { doctorId: appointment.Doctor.id }
        })}>
            <View style={styles.cardHeader}>
                <View style={styles.doctorImage}>
                    {appointment.Doctor.avatar ? (
                        <Image
                            source={{ uri: processImageUrl(appointment.Doctor.avatar) || undefined }}
                            style={styles.avatarImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <Ionicons name="person-circle" size={70} color="#E8F5E8" />
                    )}
                </View>
                <View style={styles.doctorInfo}>
                    <Text style={styles.doctorName}>
                        {appointment.Doctor?.fullName || 'Đang cập nhật'}
                    </Text>
                    <Text style={styles.doctorSpecialty}>
                        {appointment.Doctor?.specialization || 'Đang cập nhật'}
                    </Text>
                    <Text style={styles.department}>
                        {appointment.Doctor?.qualification || 'Đang cập nhật'}
                    </Text>
                </View>
                <View style={styles.statusContainer}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
                        <Ionicons
                            name={getStatusIcon(appointment.status) as any}
                            size={12}
                            color="#FFF"
                        />
                        <Text style={styles.statusText}>{getStatusText(appointment.status)}</Text>
                    </View>
                    {appointment.paymentStatus && appointment.status !== 'no_show' && appointment.status !== 'cancelled' && (
                        <View style={[styles.paymentBadge, { backgroundColor: getPaymentStatusColor(appointment.paymentStatus) }]}>
                            <Text style={styles.paymentText}>{getPaymentStatusText(appointment.paymentStatus)}</Text>
                        </View>
                    )}
                </View>
            </View>

            <View style={styles.appointmentDetails}>
                <View style={styles.detailRow}>
                    <Ionicons name="calendar" size={16} color="#666" />
                    <Text style={styles.detailText}>{formatDate(appointment.appointmentDate)}</Text>
                    <Ionicons name="time" size={16} color="#666" style={styles.detailIcon} />
                    <Text style={styles.detailText}>{formatTime(appointment.appointmentTime)}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Ionicons name="location" size={16} color="#666" />
                    <Text style={styles.detailText}>
                        Số 12,Đường Hoàng Diệu,Quận Hai Bà Trưng,Hà Nội
                    </Text>
                </View>

                {appointment.reason && (
                    <View style={styles.detailRow}>
                        <Ionicons name="document-text" size={16} color="#666" />
                        <Text style={styles.detailText}>{appointment.reason}</Text>
                    </View>
                )}

                {appointment.Doctor?.consultationFee && (
                    <View style={styles.detailRow}>
                        <Ionicons name="cash" size={16} color="#666" />
                        <Text style={styles.detailText}>Phí khám:</Text>
                        <Text style={styles.priceText}>
                            {new Intl.NumberFormat('vi-VN').format(appointment.Doctor.consultationFee)} VNĐ
                        </Text>
                    </View>
                )}

                {appointment.notes && (
                    <View style={styles.noteContainer}>
                        <Ionicons name="information-circle" size={16} color="#FFA000" />
                        <Text style={styles.noteText}>{appointment.notes}</Text>
                    </View>
                )}

                {appointment.cancellationReason && (
                    <View style={styles.cancellationContainer}>
                        <Ionicons name="warning" size={16} color="#F44336" />
                        <Text style={styles.cancellationText}>
                            Lý do hủy: {appointment.cancellationReason}
                        </Text>
                    </View>
                )}
            </View>

            <View style={styles.cardActions}>
                {['scheduled', 'confirmed'].includes(appointment.status) && (
                    <>
                        <TouchableOpacity
                            style={[
                                styles.secondaryButton,
                                !canEditAppointment(appointment) && styles.disabledButton
                            ]}
                            onPress={() => onEdit(appointment)}
                            disabled={!canEditAppointment(appointment)}
                        >
                            <Ionicons name="create-outline" size={16} color="#666" />
                            <Text style={styles.secondaryButtonText}>Sửa giờ</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => onCancel(appointment)}
                        >
                            <Ionicons name="close" size={16} color="#FF6B6B" />
                            <Text style={styles.cancelButtonText}>Hủy lịch</Text>
                        </TouchableOpacity>
                    </>
                )}

                {appointment.status === 'completed' && (
                    <>
                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={handleCreateReview}
                        >
                            <MaterialIcons name="add-comment" size={16} color="#007FFF" />
                            <Text style={styles.secondaryButtonText}>Đánh giá</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={() => onShowResult(appointment)}
                        >
                            <Ionicons name="document" size={16} color="#666" />
                            <Text style={styles.secondaryButtonText}>Kết quả</Text>
                        </TouchableOpacity>
                        <CreateReviewForm
                            doctorId={appointment.Doctor.id}
                            appointmentId={appointment.id}
                            doctorName={appointment.Doctor.fullName}
                            isVisible={showCreateForm}
                            onClose={() => setShowCreateForm(false)}

                        />

                    </>
                )}

                {['cancelled', 'no_show'].includes(appointment.status) && (
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => router.navigate({
                            pathname: '/(booking)/home',
                            params: {
                                doctorId: appointment.Doctor.id,
                                departmentId: appointment.Department.id
                            }
                        })}
                    >
                        <Ionicons name="refresh" size={16} color="#4ECDC4" />
                        <Text style={styles.primaryButtonText}>Đặt lịch mới</Text>
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    appointmentCard: {
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    doctorImage: {
        marginRight: 12,
    },
    avatarImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
    },
    doctorInfo: {
        flex: 1,
        marginRight: 12,
    },
    doctorName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginBottom: 2,
    },
    doctorSpecialty: {
        fontSize: 14,
        color: '#4ECDC4',
        fontWeight: '500',
        marginBottom: 2,
    },
    department: {
        fontSize: 12,
        color: '#666',
    },
    statusContainer: {
        alignItems: 'flex-end',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        marginBottom: 4,
    },
    statusText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    paymentBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    paymentText: {
        color: '#FFF',
        fontSize: 8,
        fontWeight: 'bold',
    },
    appointmentDetails: {
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    detailText: {
        fontSize: 13,
        color: '#666',
        marginLeft: 6,
        flex: 1,
    },
    detailIcon: {
        marginLeft: 16,
    },
    priceText: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginLeft: 'auto',
    },
    noteContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#FFF9E6',
        padding: 8,
        borderRadius: 6,
        marginTop: 8,
    },
    noteText: {
        fontSize: 12,
        color: '#FFA000',
        marginLeft: 6,
        flex: 1,
    },
    cancellationContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#FFEBEE',
        padding: 8,
        borderRadius: 6,
        marginTop: 8,
    },
    cancellationText: {
        fontSize: 12,
        color: '#F44336',
        marginLeft: 6,
        flex: 1,
    },
    cardActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },
    primaryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#4ECDC4',
    },
    primaryButtonText: {
        fontSize: 12,
        color: '#4ECDC4',
        fontWeight: '500',
        marginLeft: 4,
    },
    secondaryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    secondaryButtonText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '500',
        marginLeft: 4,
    },
    cancelButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#FF6B6B',
    },
    cancelButtonText: {
        fontSize: 12,
        color: '#FF6B6B',
        fontWeight: '500',
        marginLeft: 4,
    },
    disabledButton: {
        opacity: 0.5,
    },
});