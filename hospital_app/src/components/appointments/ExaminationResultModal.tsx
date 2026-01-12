import React, { useState, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    ScrollView,
    Pressable,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { getAllMedicalRecordsAPI } from '@/utils/api';
import { formatDate } from '@/utils/appointmentUtils';

interface ExaminationResultModalProps {
    visible: boolean;
    appointment: IAppointment | null;
    onClose: () => void;
}

export const ExaminationResultModal: React.FC<ExaminationResultModalProps> = ({
    visible,
    appointment,
    onClose
}) => {
    const [examinationResult, setExaminationResult] = useState<IMedicalRecord | null>(null);
    const [loadingResult, setLoadingResult] = useState(false);

    useEffect(() => {
        const fetchExaminationResult = async () => {
            if (!appointment?.id) return;

            setLoadingResult(true);
            try {
                const res = await getAllMedicalRecordsAPI({ appointmentId: appointment.id });

                if (res.medicalRecords && res.medicalRecords.length > 0) {
                    setExaminationResult(res.medicalRecords[0]);
                } else {
                    // Mock data for demo
                    const mockResult: any = {
                        id: appointment.id,
                        diagnosis: "Viêm họng cấp",
                        symptoms: "Đau họng, sốt nhẹ, ho khan",
                        prescription: "Paracetamol 500mg - uống 3 lần/ngày sau ăn\nAmoxicillin 500mg - uống 2 lần/ngày",
                        notes: "Tái khám sau 1 tuần nếu triệu chứng không thuyên giảm. Nghỉ ngơi đầy đủ, uống nhiều nước.",
                        createdAt: new Date().toISOString()
                    };
                    setExaminationResult(mockResult);
                }
            } catch (error) {
                console.log('Error fetching examination result: ', error);
                // Fallback to mock data in case of error
                const mockResult: any = {
                    id: appointment.id,
                    diagnosis: "Viêm họng cấp",
                    symptoms: "Đau họng, sốt nhẹ, ho khan",
                    prescription: "Paracetamol 500mg - uống 3 lần/ngày sau ăn",
                    notes: "Tái khám sau 1 tuần nếu triệu chứng không thuyên giảm",
                    createdAt: new Date().toISOString()
                };
                setExaminationResult(mockResult);
            } finally {
                setLoadingResult(false);
            }
        };

        if (visible && appointment) {
            fetchExaminationResult();
        } else {
            setExaminationResult(null);
        }
    }, [visible, appointment]);



    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Kết Quả Khám</Text>
                        <Pressable style={styles.closeButton} onPress={onClose}>
                            <Ionicons name="close" size={24} color="#666" />
                        </Pressable>
                    </View>

                    <ScrollView style={styles.modalBody}>
                        {loadingResult ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="small" color="#2D6A4F" />
                                <Text style={styles.loadingText}>Đang tải kết quả khám...</Text>
                            </View>
                        ) : examinationResult ? (
                            <View style={styles.resultContainer}>


                                {/* Chẩn đoán */}
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Chẩn đoán</Text>
                                    <Text style={styles.diagnosisText}>
                                        {examinationResult.diagnosis}
                                    </Text>
                                </View>

                                {/* Triệu chứng */}
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Triệu chứng</Text>
                                    <Text style={styles.symptomsText}>
                                        {examinationResult.symptoms}
                                    </Text>
                                </View>

                                {/* Đơn thuốc */}
                                {examinationResult.prescription && (
                                    <View style={styles.section}>
                                        <Text style={styles.sectionTitle}>Đơn thuốc</Text>
                                        <View style={styles.medicineItem}>
                                            <Text style={styles.medicineText}>
                                                {examinationResult.prescription}
                                            </Text>
                                        </View>
                                    </View>
                                )}

                                {/* Lời khuyên */}
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Lời khuyên</Text>
                                    <Text style={styles.adviceText}>
                                        {examinationResult.notes}
                                    </Text>
                                </View>

                                {/* Lịch tái khám */}
                                {examinationResult.followUpDate && (
                                    <View style={styles.section}>
                                        <Text style={styles.sectionTitle}>Lịch tái khám</Text>
                                        <Text style={styles.nextAppointmentText}>
                                            {formatDate(examinationResult.followUpDate)}
                                        </Text>
                                    </View>
                                )}

                                {/* Ghi chú thêm */}
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Ghi chú</Text>
                                    <Text style={styles.notesText}>
                                        Vui lòng tuân thủ đúng chỉ định của bác sĩ. Nếu có bất kỳ dấu hiệu bất thường nào, hãy quay lại tái khám ngay.
                                    </Text>
                                </View>
                            </View>
                        ) : (
                            <View style={styles.noResultContainer}>
                                <Ionicons name="document-text" size={60} color="#DDD" />
                                <Text style={styles.noResultText}>Không có kết quả khám</Text>
                                <Text style={styles.noResultSubText}>
                                    Kết quả khám sẽ được cập nhật sau khi bạn hoàn thành buổi khám
                                </Text>
                            </View>
                        )}
                    </ScrollView>

                    <View style={styles.modalFooter}>
                        <TouchableOpacity style={styles.modalButton} onPress={onClose}>
                            <Text style={styles.modalButtonText}>Đóng</Text>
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
    modalFooter: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },
    modalButton: {
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        backgroundColor: '#4ECDC4',
    },
    modalButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    loadingContainer: {
        padding: 40,
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        color: '#666',
    },
    resultContainer: {
        padding: 16,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginBottom: 8,
    },
    diagnosisText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#F44336',
        backgroundColor: '#FFEBEE',
        padding: 12,
        borderRadius: 6,
    },
    symptomsText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
        backgroundColor: '#F5F5F5',
        padding: 12,
        borderRadius: 6,
    },
    medicineItem: {
        backgroundColor: '#E8F5E8',
        padding: 12,
        borderRadius: 6,
    },
    medicineText: {
        fontSize: 14,
        color: '#2D6A4F',
        lineHeight: 20,
    },
    adviceText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
        backgroundColor: '#E3F2FD',
        padding: 12,
        borderRadius: 6,
    },
    nextAppointmentText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#4ECDC4',
        backgroundColor: '#E0F2F1',
        padding: 12,
        borderRadius: 6,
        textAlign: 'center',
    },
    notesText: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
        fontStyle: 'italic',
        backgroundColor: '#FFF9E6',
        padding: 12,
        borderRadius: 6,
    },
    noResultContainer: {
        padding: 40,
        alignItems: 'center',
    },
    noResultText: {
        fontSize: 16,
        color: '#666',
        marginTop: 16,
        textAlign: 'center',
    },
    noResultSubText: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
        lineHeight: 20,
    },
});