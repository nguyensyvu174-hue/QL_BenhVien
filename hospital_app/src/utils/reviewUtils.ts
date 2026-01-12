

// Format hiển thị rating
export const formatRating = (rating: number): string => {
    return rating.toFixed(1);
};

// Tính phần trăm cho mỗi rating
export const calculateRatingPercentage = (stats: IRatingStats, rating: 1 | 2 | 3 | 4 | 5): number => {
    if (stats.totalReviews === 0) return 0;
    return (stats.ratingDistribution[rating] / stats.totalReviews) * 100;
};

// Hiển thị sao rating
export const renderStars = (rating: number, size: number = 16) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars.push('★');
        } else if (i === fullStars + 1 && hasHalfStar) {
            stars.push('½');
        } else {
            stars.push('☆');
        }
    }

    return stars.join('');
};

// Lấy màu cho rating
export const getRatingColor = (rating: number): string => {
    if (rating >= 4.5) return '#22C55E'; // green
    if (rating >= 4.0) return '#4ECDC4'; // teal
    if (rating >= 3.0) return '#F59E0B'; // amber
    if (rating >= 2.0) return '#EF4444'; // red
    return '#6B7280'; // gray
};

// Validate rating
export const isValidRating = (rating: number): boolean => {
    return Number.isInteger(rating) && rating >= 1 && rating <= 5;
};