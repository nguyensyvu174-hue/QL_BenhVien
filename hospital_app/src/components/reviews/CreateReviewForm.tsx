import React, { useState } from 'react';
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


interface CreateReviewFormProps {
    doctorId: number;
    appointmentId?: number;
    doctorName: string;
    isVisible: boolean;
    onClose: () => void;
    onReviewCreated?: () => void;
}

export const CreateReviewForm: React.FC<CreateReviewFormProps> = ({
    doctorId,
    appointmentId,
    doctorName,
    isVisible,
    onClose,
    onReviewCreated
}) => {
    const [rating, setRating] = useState<number>(4); // Mặc định 4 sao
    const [comment, setComment] = useState<string>('');
    const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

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

            const reviewData: ICreateReviewRequest = {
                doctorId,
                rating,
                comment: comment.trim(),
                isAnonymous
            };

            // Thêm appointmentId nếu có
            if (appointmentId) {
                reviewData.appointmentId = appointmentId;
            }

            const response = await reviewAPI.createReview(reviewData);

            if (response.data) {
                Alert.alert('Thành công', 'Đánh giá của bạn đã được gửi thành công!');
                resetForm();
                onReviewCreated?.();
                onClose();
            }
        } catch (error: any) {
            console.error('Error creating review:', error);
            Alert.alert(
                'Lỗi',
                error.response?.data?.message || 'Không thể gửi đánh giá. Vui lòng thử lại.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setRating(4);
        setComment('');
        setIsAnonymous(false);
    };

    const handleClose = () => {
        resetForm();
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
                    <Text style={styles.headerTitle}>Đánh giá bác sĩ</Text>
                    <View style={styles.placeholder} />
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* Doctor Info */}
                    <View style={styles.doctorSection}>
                        <Text style={styles.doctorName}>Bác sĩ {doctorName}</Text>
                        {appointmentId && (
                            <Text style={styles.appointmentNote}>
                                Đánh giá cho lịch hẹn đã hoàn thành
                            </Text>
                        )}
                    </View>

                    {/* Rating Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Chất lượng dịch vụ</Text>
                        <Text style={styles.sectionSubtitle}>
                            Bạn hài lòng như thế nào về bác sĩ?
                        </Text>

                        <View style={styles.ratingContainer}>
                            <RatingStars
                                rating={rating}
                                onRatingChange={setRating}
                                size={32}
                                editable={true}
                                showNumber={true}
                            />
                        </View>

                        <View style={styles.ratingLabels}>
                            <Text style={styles.ratingLabel}>Rất tệ</Text>
                            <Text style={styles.ratingLabel}>Bình thường</Text>
                            <Text style={styles.ratingLabel}>Rất tốt</Text>
                        </View>
                    </View>

                    {/* Comment Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Chi tiết đánh giá</Text>
                        <Text style={styles.sectionSubtitle}>
                            Chia sẻ trải nghiệm của bạn với bác sĩ
                        </Text>

                        <TextInput
                            style={styles.commentInput}
                            placeholder="Hãy chia sẻ chi tiết về trải nghiệm của bạn với bác sĩ. Đánh giá của bạn sẽ giúp người khác có cái nhìn tốt hơn..."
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

                    {/* Guidelines */}
                    <View style={styles.guidelines}>
                        <Text style={styles.guidelinesTitle}>Nguyên tắc đánh giá:</Text>
                        <Text style={styles.guideline}>• Đánh giá dựa trên trải nghiệm thực tế</Text>
                        <Text style={styles.guideline}>• Không sử dụng ngôn từ không phù hợp</Text>
                        <Text style={styles.guideline}>• Không tiết lộ thông tin cá nhân</Text>
                        <Text style={styles.guideline}>• Đánh giá phải tuân thủ quy định của ứng dụng</Text>
                    </View>
                </ScrollView>

                {/* Submit Button */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            (!rating || !comment.trim() || isSubmitting) && styles.submitButtonDisabled
                        ]}
                        onPress={handleSubmit}
                        disabled={!rating || !comment.trim() || isSubmitting}
                    >
                        {isSubmitting ? (
                            <Text style={styles.submitButtonText}>Đang gửi...</Text>
                        ) : (
                            <>
                                <Ionicons name="send" size={20} color="#FFF" />
                                <Text style={styles.submitButtonText}>Gửi đánh giá</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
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
    },
    doctorSection: {
        alignItems: 'center',
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        marginBottom: 20,
    },
    doctorName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginBottom: 8,
    },
    appointmentNote: {
        fontSize: 14,
        color: '#4ECDC4',
        fontStyle: 'italic',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2D6A4F',
        marginBottom: 4,
    },
    sectionSubtitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 16,
    },
    ratingContainer: {
        alignItems: 'center',
        marginBottom: 8,
    },
    ratingLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    ratingLabel: {
        fontSize: 12,
        color: '#999',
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
    guidelines: {
        backgroundColor: '#FFF9E6',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
    },
    guidelinesTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFA000',
        marginBottom: 8,
    },
    guideline: {
        fontSize: 12,
        color: '#FFA000',
        marginBottom: 4,
        lineHeight: 16,
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        backgroundColor: '#FFF',
    },
    submitButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4ECDC4',
        paddingVertical: 16,
        borderRadius: 12,
        gap: 8,
    },
    submitButtonDisabled: {
        backgroundColor: '#CCC',
    },
    submitButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});