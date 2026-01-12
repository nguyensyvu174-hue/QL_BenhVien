import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    Switch,
    Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RatingStars } from './RatingStars';
import { reviewAPI } from '@/services/reviewService';


interface EditReviewFormProps {
    review: IReview;
    isVisible: boolean;
    onClose: () => void;
    onReviewUpdated: () => void;
}

export const EditReviewForm: React.FC<EditReviewFormProps> = ({
    review,
    isVisible,
    onClose,
    onReviewUpdated
}) => {
    const [rating, setRating] = useState<number>(review.rating);
    const [comment, setComment] = useState<string>(review.comment || '');
    const [isAnonymous, setIsAnonymous] = useState<boolean>(review.isAnonymous);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    useEffect(() => {
        if (review) {
            setRating(review.rating);
            setComment(review.comment || '');
            setIsAnonymous(review.isAnonymous);
        }
    }, [review]);

    const handleSubmit = async () => {
        if (!rating) {
            Alert.alert('Thông báo', 'Vui lòng chọn số sao đánh giá');
            return;
        }

        if (!comment.trim()) {
            Alert.alert('Thông báo', 'Vui lòng nhập nội dung đánh giá');
            return;
        }

        try {
            setIsSubmitting(true);

            const updateData: IUpdateReviewRequest = {
                rating,
                comment: comment.trim(),
                isAnonymous
            };

            const response = await reviewAPI.updateReview(review.id, updateData);

            if (response.data) {
                Alert.alert('Thành công', 'Đánh giá của bạn đã được cập nhật!');
                onReviewUpdated();
                onClose();
            }
        } catch (error: any) {
            console.error('Error updating review:', error);
            Alert.alert(
                'Lỗi',
                error.response?.data?.message || 'Không thể cập nhật đánh giá. Vui lòng thử lại.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        onClose();
    };

    return (
        <Modal
            visible={isVisible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={handleClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color="#666" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Chỉnh sửa đánh giá</Text>
                    <View style={styles.placeholder} />
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* Rating Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Chất lượng dịch vụ</Text>

                        <View style={styles.ratingContainer}>
                            <RatingStars
                                rating={rating}
                                onRatingChange={setRating}
                                size={32}
                                editable={true}
                                showNumber={true}
                            />
                        </View>
                    </View>

                    {/* Comment Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Chi tiết đánh giá</Text>

                        <TextInput
                            style={styles.commentInput}
                            placeholder="Chia sẻ trải nghiệm của bạn..."
                            value={comment}
                            onChangeText={setComment}
                            multiline
                            numberOfLines={6}
                            textAlignVertical="top"
                            placeholderTextColor="#999"
                        />

                        <Text style={styles.charCount}>
                            {comment.length}/500 ký tự
                        </Text>
                    </View>

                    {/* Privacy Section */}
                    <View style={styles.section}>
                        <View style={styles.privacyContainer}>
                            <View style={styles.privacyText}>
                                <Text style={styles.privacyTitle}>Ẩn danh</Text>
                                <Text style={styles.privacyDescription}>
                                    Đánh giá của bạn sẽ được hiển thị công khai nhưng ẩn tên và ảnh đại diện
                                </Text>
                            </View>
                            <Switch
                                value={isAnonymous}
                                onValueChange={setIsAnonymous}
                                trackColor={{ false: '#f0f0f0', true: '#4ECDC4' }}
                                thumbColor={isAnonymous ? '#FFF' : '#f4f3f4'}
                            />
                        </View>
                    </View>
                </ScrollView>

                {/* Action Buttons */}
                <View style={styles.footer}>
                    <View style={styles.footerActions}>
                        <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => {
                                Alert.alert(
                                    'Xóa đánh giá',
                                    'Bạn có chắc chắn muốn xóa đánh giá này?',
                                    [
                                        { text: 'Hủy', style: 'cancel' },
                                        { text: 'Xóa', style: 'destructive', onPress: handleDelete }
                                    ]
                                );
                            }}
                        >
                            <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
                            <Text style={styles.deleteButtonText}>Xóa</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.submitButton,
                                (!rating || !comment.trim() || isSubmitting) && styles.submitButtonDisabled
                            ]}
                            onPress={handleSubmit}
                            disabled={!rating || !comment.trim() || isSubmitting}
                        >
                            {isSubmitting ? (
                                <Text style={styles.submitButtonText}>Đang lưu...</Text>
                            ) : (
                                <>
                                    <Ionicons name="save" size={20} color="#FFF" />
                                    <Text style={styles.submitButtonText}>Lưu thay đổi</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );

    async function handleDelete() {
        try {
            await reviewAPI.deleteReview(review.id);
            Alert.alert('Thành công', 'Đánh giá đã được xóa!');
            onReviewUpdated();
            onClose();
        } catch (error: any) {
            console.error('Error deleting review:', error);
            Alert.alert(
                'Lỗi',
                error.response?.data?.message || 'Không thể xóa đánh giá. Vui lòng thử lại.'
            );
        }
    }
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    closeButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    placeholder: {
        width: 32,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2D6A4F',
        marginBottom: 16,
    },
    ratingContainer: {
        alignItems: 'center',
    },
    commentInput: {
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        minHeight: 120,
        textAlignVertical: 'top',
        backgroundColor: '#F8F9FA',
    },
    charCount: {
        fontSize: 12,
        color: '#999',
        textAlign: 'right',
        marginTop: 8,
    },
    privacyContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
    },
    privacyText: {
        flex: 1,
        marginRight: 16,
    },
    privacyTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D6A4F',
        marginBottom: 4,
    },
    privacyDescription: {
        fontSize: 14,
        color: '#666',
        lineHeight: 18,
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        backgroundColor: '#FFF',
    },
    footerActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#FF6B6B',
        gap: 6,
    },
    deleteButtonText: {
        color: '#FF6B6B',
        fontSize: 14,
        fontWeight: '600',
    },
    submitButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4ECDC4',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
        gap: 8,
    },
    submitButtonDisabled: {
        backgroundColor: '#CCC',
    },
    submitButtonText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
});