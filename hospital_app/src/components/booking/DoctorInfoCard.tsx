import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface DoctorInfoCardProps {
    doctor: IDoctor;
}

export const DoctorInfoCard: React.FC<DoctorInfoCardProps> = ({ doctor }) => {
    return (
        <View style={styles.doctorCard}>
            <View style={styles.doctorInfo}>
                <Text style={styles.doctorName}>{doctor.fullName || 'Đang cập nhật'}</Text>
                <Text style={styles.doctorSpecialty}>{doctor.specialization || 'Đang cập nhật'}</Text>
                <Text style={styles.doctorHospital}>{doctor.Department?.name || 'Đang cập nhật'}</Text>

                <View style={styles.doctorDetails}>
                    <View style={styles.detailItem}>
                        <Ionicons name="school" size={16} color="#666" />
                        <Text style={styles.detailText}>{doctor.qualification || 'Đang cập nhật'}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <MaterialIcons name="work" size={16} color="#666" />
                        <Text style={styles.detailText}>
                            {doctor.experience ? `${doctor.experience} năm kinh nghiệm` : 'Đang cập nhật'}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.priceSection}>
                <Text style={styles.priceLabel}>Phí khám</Text>
                <Text style={styles.price}>
                    {new Intl.NumberFormat('vi-VN').format(doctor.consultationFee)} VND
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    doctorCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    doctorInfo: {
        flex: 1,
    },
    doctorName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    doctorSpecialty: {
        fontSize: 14,
        color: '#2E86DE',
        marginBottom: 2,
    },
    doctorHospital: {
        fontSize: 13,
        color: '#666',
        marginBottom: 12,
    },
    doctorDetails: {
        marginTop: 8,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    detailText: {
        fontSize: 12,
        color: '#666',
        marginLeft: 8,
    },
    priceSection: {
        alignItems: 'flex-end',
    },
    priceLabel: {
        fontSize: 12,
        color: '#666',
        marginBottom: 4,
    },
    price: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FF6B35',
    },
});