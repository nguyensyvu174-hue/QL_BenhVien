import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { calculateRatingPercentage, renderStars } from '@/utils/reviewUtils';
import { RatingStars } from './RatingStars';

interface RatingStatsProps {
    stats: IRatingStats;
    showDetails?: boolean;
}

export const RatingStats: React.FC<RatingStatsProps> = ({
    stats,
    showDetails = true
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.overview}>
                <View style={styles.ratingMain}>
                    <Text style={styles.averageRating}>
                        {Number(stats?.averageRating ?? 0).toFixed(1)}

                    </Text>
                    <RatingStars rating={stats.averageRating} size={16} />
                    <Text style={styles.totalReviews}>
                        {stats.totalReviews} đánh giá
                    </Text>
                </View>
            </View>

            {showDetails && (
                <View style={styles.details}>
                    {([5, 4, 3, 2, 1] as const).map((rating) => (
                        <View key={rating} style={styles.ratingRow}>
                            <Text style={styles.ratingLabel}>
                                {rating} sao
                            </Text>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        {
                                            width: `${calculateRatingPercentage(stats, rating)}%`
                                        }
                                    ]}
                                />
                            </View>
                            <Text style={styles.ratingCount}>
                                {stats.ratingDistribution[rating]}
                            </Text>
                        </View>
                    ))}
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
    },
    overview: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    ratingMain: {
        alignItems: 'center',
        flex: 1,
    },
    averageRating: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginBottom: 4,
    },
    totalReviews: {
        fontSize: 12,
        color: '#666',
        marginTop: 4,
    },
    details: {
        gap: 8,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    ratingLabel: {
        fontSize: 12,
        color: '#666',
        width: 40,
    },
    progressBar: {
        flex: 1,
        height: 6,
        backgroundColor: '#F0F0F0',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#FFD700',
        borderRadius: 3,
    },
    ratingCount: {
        fontSize: 12,
        color: '#666',
        width: 30,
        textAlign: 'right',
    },
});