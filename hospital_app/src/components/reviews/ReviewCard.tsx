import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { RatingStars } from './RatingStars';
import { processImageUrl } from '@/utils/appointmentUtils';

interface ReviewCardProps {
    review: any;
    showActions?: boolean;
    onEdit?: (review: IReview) => void;
    onDelete?: (review: IReview) => void;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
    review,
    showActions = false,
    onEdit,
    onDelete
}) => {
    const patientName = review.isAnonymous
        ? 'Ẩn danh'
        : review.Patient?.fullName || 'Khách hàng';

    const patientAvatar = review.isAnonymous
        ? null
        : review.Patient?.User?.avatar;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.patientInfo}>
                    {patientAvatar ? (
                        <Image
                            source={{ uri: processImageUrl(patientAvatar) || undefined }}
                            style={styles.avatar}
                        />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Ionicons name="person" size={16} color="#666" />
                        </View>
                    )}
                    <View style={styles.patientDetails}>
                        <Text style={styles.patientName}>{patientName}</Text>
                        <Text style={styles.reviewDate}>
                            {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                        </Text>
                    </View>
                </View>

                <RatingStars rating={review.rating} size={14} showNumber={false} />
            </View>

            {review.comment && (
                <Text style={styles.comment}>{review.comment}</Text>
            )}

            {showActions && (
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => onEdit?.(review)}
                    >
                        <Ionicons name="create-outline" size={16} color="#666" />
                        <Text style={styles.actionText}>Sửa</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => onDelete?.(review)}
                    >
                        <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
                        <Text style={[styles.actionText, { color: '#FF6B6B' }]}>Xóa</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    patientInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    avatarPlaceholder: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    patientDetails: {
        flex: 1,
    },
    patientName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2D6A4F',
        marginBottom: 2,
    },
    reviewDate: {
        fontSize: 12,
        color: '#999',
    },
    comment: {
        fontSize: 14,
        color: '#333',
        lineHeight: 20,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 12,
        gap: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionText: {
        fontSize: 12,
        color: '#666',
    },
});