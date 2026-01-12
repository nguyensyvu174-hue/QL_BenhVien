import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { RatingStars } from './RatingStars';
import { processImageUrl } from '@/utils/imageUtils';
import { router } from 'expo-router';

interface DoctorCardProps {
    doctor: IDoctor;
    isSelected?: boolean;
    onSelect?: (doctor: IDoctor) => void;
    onPress?: (doctor: IDoctor) => void;
    showRating?: boolean;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({
    doctor,
    isSelected = false,
    onSelect,
    onPress,
    showRating = true
}) => {
    const isActive = doctor.status === 'active';
    const isOnLeave = doctor.status === 'on_leave';
    if (isOnLeave) {
        return null;
    }
    const handlePress = () => {
        // Chỉ cho phép click nếu bác sĩ đang active
        if (!isActive) return;

        if (onSelect) {
            onSelect(doctor);
        }
        if (onPress) {
            onPress(doctor);
        }
    };

    // Hàm xử lý hiển thị trạng thái
    const getStatusInfo = () => {
        switch (doctor.status) {
            case 'active':
                return {
                    color: '#4CAF50',
                    text: 'Đang làm việc',
                    dotColor: '#4CAF50'
                };
            case 'inactive':
                return {
                    color: '#FF9800',
                    text: 'Nghỉ phép',
                    dotColor: '#FF9800'
                };
            case 'on_leave':
                return {
                    color: '#F44336',
                    text: 'Nghỉ việc',
                    dotColor: '#F44336'
                };

            default:
                return {
                    color: '#666',
                    text: doctor.status,
                    dotColor: '#666'
                };
        }
    };

    const statusInfo = getStatusInfo();

    return (
        <TouchableOpacity
            style={[
                styles.container,
                isSelected && styles.selectedContainer,
                !isActive && styles.disabledContainer
            ]}
            onPress={handlePress}
            disabled={!isActive} // Vô hiệu hóa touch khi không active
        >
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    {doctor.avatar ? (
                        <Image
                            source={{ uri: processImageUrl(doctor.avatar) || undefined }}
                            style={[
                                styles.avatar,
                                !isActive && styles.disabledAvatar
                            ]}
                        />
                    ) : (
                        <Ionicons
                            name="person-circle"
                            size={60}
                            color={isActive ? "#E8F5E8" : "#CCCCCC"}
                        />
                    )}
                    {/* Badge trạng thái trên avatar */}
                    {!isActive && (
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusBadgeText}>
                                {doctor.status === 'on_leave' ? 'Nghỉ' : 'Off'}
                            </Text>
                        </View>
                    )}
                </View>

                <View style={styles.infoContainer}>
                    <Text style={[
                        styles.name,
                        !isActive && styles.disabledText
                    ]}>
                        {doctor.fullName}
                    </Text>
                    <Text style={[
                        styles.specialty,
                        !isActive && styles.disabledText
                    ]}>
                        {doctor.specialization}
                    </Text>
                    <Text style={[
                        styles.experience,
                        !isActive && styles.disabledText
                    ]}>
                        {doctor.experience} năm kinh nghiệm
                    </Text>
                    <Text style={[
                        styles.experience,
                        !isActive && styles.disabledText
                    ]}>
                        {doctor.qualification}
                    </Text>

                    {showRating && doctor.averageRating && (
                        <View style={styles.ratingContainer}>
                            <RatingStars
                                rating={doctor.averageRating}
                                size={14}
                                showNumber={true}

                            />

                            <TouchableOpacity
                                style={[
                                    styles.reviewsButton,
                                    !isActive && styles.disabledReviewsButton
                                ]}
                                onPress={() => router.navigate({
                                    pathname: '/(booking)/DoctorReviewsScreen',
                                    params: { doctorId: doctor.id }
                                })}
                                disabled={!isActive}
                            >
                                <Ionicons
                                    name="star"
                                    size={16}
                                    color={isActive ? "#FFD700" : "#CCCCCC"}
                                />
                                <Text style={[
                                    styles.reviewsButtonText,
                                    !isActive && styles.disabledText
                                ]}>
                                    Xem {doctor.totalReviews} đánh giá
                                </Text>
                                <Ionicons
                                    name="chevron-forward"
                                    size={16}
                                    color={isActive ? "#666" : "#CCCCCC"}
                                />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Chỉ hiển thị selection indicator khi active */}
                {isActive && (
                    <View style={[
                        styles.selectionIndicator,
                        isSelected && styles.selectedIndicator
                    ]}>
                        {isSelected && (
                            <Ionicons name="checkmark" size={16} color="#FFF" />
                        )}
                    </View>
                )}
            </View>

            <Text style={[
                styles.description,
                !isActive && styles.disabledText
            ]}>
                {doctor.description}
            </Text>

            <View style={styles.footer}>
                <View style={styles.availability}>
                    <View
                        style={[
                            styles.availabilityDot,
                            { backgroundColor: statusInfo.dotColor }
                        ]}
                    />
                    <Text style={[
                        styles.availabilityText,
                        { color: statusInfo.color }
                    ]}>
                        {statusInfo.text}
                    </Text>
                </View>

                <View style={styles.priceContainer}>
                    <Text style={[
                        styles.price,
                        !isActive && styles.disabledText
                    ]}>
                        {new Intl.NumberFormat('vi-VN').format(doctor.consultationFee || 0)} VNĐ
                    </Text>
                    <Text style={[
                        styles.priceLabel,
                        !isActive && styles.disabledText
                    ]}>
                        /lượt khám
                    </Text>
                </View>
            </View>

            {/* Overlay thông báo khi không active */}
            {!isActive && (
                <View style={styles.overlay}>
                    <Text style={styles.overlayText}>
                        {doctor.status === 'on_leave'
                            ? 'Bác sĩ đã nghỉ việc'
                            : 'Bác sĩ đang nghỉ phép'
                        }
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 2,
        borderColor: 'transparent',
        position: 'relative',
    },
    selectedContainer: {
        borderColor: '#4ECDC4',
        backgroundColor: '#F0FFFE',
    },
    disabledContainer: {
        backgroundColor: '#F5F5F5',
        borderColor: '#E0E0E0',
        opacity: 0.7,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    avatarContainer: {
        marginRight: 12,
        position: 'relative',
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
    },
    disabledAvatar: {
        opacity: 0.5,
    },
    statusBadge: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: '#FF9800',
        borderRadius: 8,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    statusBadgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    infoContainer: {
        flex: 1,
        marginRight: 12,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginBottom: 4,
    },
    specialty: {
        fontSize: 14,
        color: '#4ECDC4',
        fontWeight: '500',
        marginBottom: 2,
    },
    experience: {
        fontSize: 12,
        color: '#666',
        marginBottom: 6,
    },
    disabledText: {
        color: '#999',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    reviewCount: {
        fontSize: 12,
        color: '#666',
    },
    selectionIndicator: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#DDD',
        justifyContent: 'center',
        alignItems: 'center',
    },
    reviewsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: '#FFF9E6',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#FFE082',
    },
    disabledReviewsButton: {
        backgroundColor: '#F5F5F5',
        borderColor: '#E0E0E0',
    },
    reviewsButtonText: {
        fontSize: 12,
        color: '#FFA000',
        fontWeight: '500',
        marginLeft: 4,
        marginRight: 4,
    },
    selectedIndicator: {
        backgroundColor: '#4ECDC4',
        borderColor: '#4ECDC4',
    },
    description: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
        marginBottom: 12,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    availability: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    availabilityDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    availabilityText: {
        fontSize: 12,
        fontWeight: '500',
    },
    priceContainer: {
        alignItems: 'flex-end',
    },
    price: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    priceLabel: {
        fontSize: 10,
        color: '#666',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    overlayText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#F44336',
        textAlign: 'center',
        paddingHorizontal: 16,
    },
});