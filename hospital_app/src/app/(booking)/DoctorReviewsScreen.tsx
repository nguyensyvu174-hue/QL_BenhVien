import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    Alert,
    RefreshControl,
    ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { reviewAPI } from '@/services/reviewService';
import { getDoctorByIdAPI } from '@/utils/api';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import { RatingStats } from '@/components/reviews/RatingStats';
import { CreateReviewForm } from '@/components/reviews/CreateReviewForm';
import { EditReviewForm } from '@/components/reviews/EditReviewForm';

const DoctorReviewsScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const doctorId = Number(params.doctorId);

    const [doctor, setDoctor] = useState<IDoctor | null>(null);
    const [allReviews, setAllReviews] = useState<IReview[]>([]);
    const [myReviews, setMyReviews] = useState<any>([]);
    const [ratingStats, setRatingStats] = useState<IRatingStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [selectedReview, setSelectedReview] = useState<IReview | null>(null);
    const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch doctor info
            const doctorRes = await getDoctorByIdAPI(doctorId);
            if (doctorRes.data) {
                setDoctor(doctorRes.data);
            }

            // Fetch reviews
            const reviewsRes = await reviewAPI.getDoctorReviews(doctorId, { limit: 50 });
            if (reviewsRes.data) {
                setAllReviews(reviewsRes.data.reviews);
            }

            // Fetch rating stats
            const statsRes = await reviewAPI.getDoctorRatingStats(doctorId);
            if (statsRes.data) {
                setRatingStats(statsRes.data);
            }

            // Fetch my reviews (TẤT CẢ reviews của tôi)
            const myReviewsRes = await reviewAPI.getMyReviewForDoctor(doctorId);
            if (myReviewsRes.data) {
                setMyReviews(myReviewsRes.data);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            Alert.alert('Lỗi', 'Không thể tải thông tin đánh giá');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (doctorId) {
            fetchData();
        }
    }, [doctorId]);

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
            >
                <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
            </TouchableOpacity>
            <View style={styles.headerTitle}>
                <Text style={styles.title}>Đánh giá & Nhận xét</Text>
                <Text style={styles.subtitle}>Bác sĩ {doctor?.fullName}</Text>
            </View>
            <View style={styles.placeholder} />
        </View>
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const handleCreateReview = () => {
        setShowCreateForm(true);
    };

    const handleEditReview = (review: IReview) => {
        setSelectedReview(review);
        setShowEditForm(true);
    };

    const handleDeleteReview = (review: IReview) => {
        Alert.alert(
            'Xóa đánh giá',
            'Bạn có chắc chắn muốn xóa đánh giá này?',
            [
                { text: 'Hủy', style: 'cancel' },
                {
                    text: 'Xóa',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await reviewAPI.deleteReview(review.id);
                            Alert.alert('Thành công', 'Đánh giá đã được xóa!');
                            fetchData();

                        } catch (error: any) {
                            Alert.alert('Lỗi', 'Không thể xóa đánh giá');
                        }
                    }
                }
            ]
        );
    };

    const handleReviewCreated = () => {
        fetchData();
    };

    const handleReviewUpdated = () => {
        fetchData();
    };

    const renderTabs = () => (
        <View style={styles.tabContainer}>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'all' && styles.activeTab]}
                onPress={() => setActiveTab('all')}
            >
                <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
                    Tất cả đánh giá ({allReviews.length})
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.tab, activeTab === 'my' && styles.activeTab]}
                onPress={() => setActiveTab('my')}
            >
                <Text style={[styles.tabText, activeTab === 'my' && styles.activeTabText]}>
                    Đánh giá của tôi ({myReviews.length})
                </Text>
            </TouchableOpacity>
        </View>
    );

    // XÓA HOÀN TOÀN hàm renderMyReviewSection và renderMyReviewsQuickSection

    const renderCreateReviewButton = () => (
        <View style={styles.createReviewSection}>
            <TouchableOpacity
                style={styles.createReviewButton}
                onPress={handleCreateReview}
            >
                <Ionicons name="create-outline" size={20} color="#4ECDC4" />
                <Text style={styles.createReviewButtonText}>Viết đánh giá</Text>
            </TouchableOpacity>
        </View>
    );

    const renderReviewsList = () => {
        const reviewsToShow = activeTab === 'all' ? allReviews : myReviews;
        // THÊM KIỂM TRA NÀY

        if (reviewsToShow.length === 0) {
            return (
                <View style={styles.emptyReviews}>
                    <Ionicons
                        name="chatbubble-outline"
                        size={60}
                        color="#DDD"
                    />
                    <Text style={styles.emptyReviewsText}>
                        {activeTab === 'all'
                            ? 'Chưa có đánh giá nào'
                            : 'Bạn chưa có đánh giá nào'
                        }
                    </Text>
                    <Text style={styles.emptyReviewsSubtext}>
                        {activeTab === 'all'
                            ? 'Hãy là người đầu tiên đánh giá bác sĩ này'
                            : 'Chia sẻ trải nghiệm của bạn với bác sĩ'
                        }
                    </Text>

                    {activeTab === 'my' && (
                        <TouchableOpacity
                            style={styles.createFirstReviewButton}
                            onPress={handleCreateReview}
                        >
                            <Text style={styles.createFirstReviewButtonText}>
                                Viết đánh giá đầu tiên
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>
            );
        }

        return (
            <View style={styles.reviewsSection}>
                <Text style={styles.reviewsTitle}>
                    {activeTab === 'all'
                        ? `Tất cả đánh giá (${reviewsToShow.length})`
                        : `Đánh giá của tôi (${reviewsToShow.length})`
                    }
                </Text>

                {reviewsToShow && Array.isArray(reviewsToShow) && reviewsToShow.map((review) => (
                    <ReviewCard
                        key={review.id}
                        review={review}
                        showActions={activeTab === 'my'}
                        onEdit={() => handleEditReview(review)}
                        onDelete={() => handleDeleteReview(review)}
                    />
                ))}
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
                {renderHeader()}
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#4ECDC4" />
                    <Text style={styles.loadingText}>Đang tải đánh giá...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

            {renderHeader()}

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Rating Stats */}
                {ratingStats && (
                    <View style={styles.statsSection}>
                        <RatingStats stats={ratingStats} />
                    </View>
                )}

                {/* Create Review Button - LUÔN HIỂN THỊ */}
                {renderCreateReviewButton()}

                {/* Tabs */}
                {renderTabs()}

                {/* Reviews List */}
                {renderReviewsList()}
            </ScrollView>

            {/* Create Review Form */}
            {doctor && (
                <CreateReviewForm
                    doctorId={doctorId}
                    doctorName={doctor.fullName}
                    isVisible={showCreateForm}
                    onClose={() => setShowCreateForm(false)}
                    onReviewCreated={handleReviewCreated}
                />
            )}

            {/* Edit Review Form */}
            {selectedReview && (
                <EditReviewForm
                    review={selectedReview}
                    isVisible={showEditForm}
                    onClose={() => {
                        setShowEditForm(false);
                        setSelectedReview(null);
                    }}
                    onReviewUpdated={handleReviewUpdated}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: '#F8F9FA',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        flex: 1,
        alignItems: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    placeholder: {
        width: 40,
    },
    scrollView: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#666',
    },
    statsSection: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    createReviewSection: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    createReviewButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4ECDC4',
        paddingVertical: 16,
        borderRadius: 12,
        gap: 8,
    },
    createReviewButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginBottom: 16,
        backgroundColor: '#F0F0F0',
        borderRadius: 8,
        padding: 4,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 8,
        borderRadius: 6,
    },
    activeTab: {
        backgroundColor: '#FFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#666',
    },
    activeTabText: {
        color: '#2D6A4F',
        fontWeight: 'bold',
    },
    reviewsSection: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    reviewsTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginBottom: 16,
    },
    emptyReviews: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyReviewsText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#666',
        marginTop: 16,
        textAlign: 'center',
    },
    emptyReviewsSubtext: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
    },
    createFirstReviewButton: {
        backgroundColor: '#4ECDC4',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
        marginTop: 16,
    },
    createFirstReviewButtonText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
});

export default DoctorReviewsScreen;