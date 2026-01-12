import React, { memo } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { processImageUrl } from '@/utils/imageUtils';
import { RatingStars } from '../reviews/RatingStars';
import { router } from 'expo-router';

interface DoctorCardProps {
    doctor: IDoctor;

}

export const DoctorCard: React.FC<DoctorCardProps> = memo(({ doctor }) => {
    return (
        <TouchableOpacity
            style={styles.doctorCard}
            onPress={() => router.navigate({
                pathname: '/(booking)/DoctorReviewsScreen',
                params: { doctorId: doctor.id }
            })}
        >
            {/* Avatar trên cùng */}
            <View style={styles.avatarContainer}>
                <Image
                    source={{ uri: processImageUrl(doctor.avatar || null) || undefined }}
                    style={styles.doctorAvatar}
                    resizeMode="cover"
                />
                {/* Badge trạng thái online/offline */}
                <View style={[
                    styles.statusBadge,
                    doctor.status === 'active' ? styles.onlineBadge : styles.offlineBadge
                ]}>
                    <Text style={styles.statusText}>
                        {doctor.status === 'active' ? 'Online' : 'Offline'}
                    </Text>
                </View>
            </View>

            {/* Thông tin bác sĩ phía dưới */}
            <View style={styles.doctorInfo}>
                <Text style={styles.doctorName} numberOfLines={1}>{doctor.fullName}</Text>
                <Text style={styles.doctorSpecialty} numberOfLines={1}>{doctor.specialization}</Text>
                <View style={styles.statItem}>
                    <Ionicons name="medical" size={14} color="#666" />
                    <Text style={styles.statText}>{doctor.experience} năm kinh nghiệm</Text>
                </View>
                {/* Rating và kinh nghiệm */}
                <View style={styles.ratingContainer}>
                    <RatingStars
                        rating={doctor.averageRating || 5}
                        size={14}
                        showNumber={true}
                    />

                </View>



                {/* Giá khám */}
                <View style={styles.feeContainer}>
                    <Text style={styles.feeLabel}>Giá khám:</Text>
                    <Text style={styles.feeAmount}>
                        {new Intl.NumberFormat('vi-VN').format(doctor.consultationFee || 0)} VNĐ
                    </Text>
                </View>

                {/* Nút đặt lịch */}
                <TouchableOpacity style={styles.bookButton} onPress={() => router.navigate({
                    pathname: '/(booking)/home',
                    params: {
                        doctorId: doctor.id,
                        departmentId: doctor.Department.id
                    }
                })}>
                    <Text style={styles.bookButtonText}>Đặt lịch ngay</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    doctorCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 8,
        marginBottom: 16,
        width: 200, // Card nhỏ hơn để hiển thị nhiều card trên 1 hàng
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        alignItems: 'center',
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 12,
    },
    doctorAvatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        borderColor: '#E8F5F4',
    },
    statusBadge: {
        position: 'absolute',
        bottom: -4,
        right: -4,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#FFF',
    },
    onlineBadge: {
        backgroundColor: '#4ECDC4',
    },
    offlineBadge: {
        backgroundColor: '#999',
    },
    statusText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    doctorInfo: {
        width: '100%',
        alignItems: 'center',
    },
    doctorName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginBottom: 4,
        textAlign: 'center',
    },
    doctorSpecialty: {
        fontSize: 12,
        color: '#666',
        marginBottom: 8,
        fontWeight: '500',
        textAlign: 'center',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    ratingCount: {
        fontSize: 12,
        color: '#666',
        marginLeft: 4,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 8,
    },
    statItem: {
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
    },
    statText: {
        fontSize: 10,
        color: '#666',
        marginLeft: 4,
    },
    feeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 12,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    feeLabel: {
        fontSize: 12,
        color: '#666',
    },
    feeAmount: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    bookButton: {
        backgroundColor: '#4ECDC4',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        width: '100%',
        alignItems: 'center',
    },
    bookButtonText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
});