import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface RatingStarsProps {
    rating: number;
    onRatingChange?: (rating: number) => void;
    size?: number;
    editable?: boolean;
    showNumber?: boolean;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
    rating,
    onRatingChange,
    size = 20,
    editable = false,
    showNumber = false
}) => {
    const handleStarPress = (selectedRating: number) => {
        if (editable && onRatingChange) {
            onRatingChange(selectedRating);
        }
    };

    const renderStar = (position: number) => {
        const filled = position <= rating;

        return (
            <TouchableOpacity
                key={position}
                onPress={() => handleStarPress(position)}
                disabled={!editable}
                style={styles.star}
            >
                <Ionicons
                    name={filled ? "star" : "star-outline"}
                    size={size}
                    color={filled ? "#FFD700" : "#DDD"}
                />
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map(renderStar)}
            </View>
            {showNumber && (
                <Text style={styles.ratingText}>
                    {Number(rating).toFixed(1)}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    starsContainer: {
        flexDirection: 'row',
    },
    star: {
        marginRight: 2,
    },
    ratingText: {
        marginLeft: 6,
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
});