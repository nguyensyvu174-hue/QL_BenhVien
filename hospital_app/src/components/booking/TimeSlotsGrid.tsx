import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';

import { getAllPossibleSlots } from '@/utils/bookingUtils';
import { MaterialIcons } from '@expo/vector-icons';

interface TimeSlotsGridProps {
    availableSlots: string[];
    bookedSlots: string[];
    selectedTime: string;
    selectedDate: Date;
    loadingSlots: boolean;
    onTimeSelect: (time: string) => void;
    formatTimeSlot: (time: string) => string;
    isMorningSlot: (time: string) => boolean;
    isSlotBooked: (time: string) => boolean;
    isSlotAvailable: (time: string) => boolean;
    isSlotPassed: (time: string, date: Date) => boolean;
    isSlotSelectable: (time: string, date: Date) => boolean;
}

export const TimeSlotsGrid: React.FC<TimeSlotsGridProps> = ({
    availableSlots,
    bookedSlots,
    selectedTime,
    selectedDate,
    loadingSlots,
    onTimeSelect,
    formatTimeSlot,
    isMorningSlot,
    isSlotBooked,
    isSlotAvailable,
    isSlotPassed,
    isSlotSelectable,
}) => {
    if (loadingSlots) {
        return (
            <View style={styles.loadingSlotsContainer}>
                <ActivityIndicator size="small" color="#2E86DE" />
                <Text style={styles.loadingSlotsText}>Đang tải khung giờ...</Text>
            </View>
        );
    }

    const allPossibleSlots = getAllPossibleSlots();

    if (availableSlots.length === 0 && bookedSlots.length === 0) {
        return (
            <View style={styles.noSlotsContainer}>
                <MaterialIcons name="schedule" size={48} color="#ccc" />
                <Text style={styles.noSlotsText}>Không có khung giờ khả dụng</Text>
                <Text style={styles.noSlotsSubText}>
                    Vui lòng chọn ngày khác hoặc liên hệ phòng khám
                </Text>
            </View>
        );
    }

    // Nhóm các khung giờ theo buổi
    const morningSlots = allPossibleSlots.filter((slot) => isMorningSlot(slot));
    const afternoonSlots = allPossibleSlots.filter((slot) => !isMorningSlot(slot));

    const renderTimeSlot = (time: string, index: number, session: string) => {
        const timeDisplay = formatTimeSlot(time);
        const isSelected = selectedTime === time;
        const isBooked = isSlotBooked(time);
        const isAvailable = isSlotAvailable(time);
        const isPassed = isSlotPassed(time, selectedDate);
        const isSelectable = isSlotSelectable(time, selectedDate);

        return (
            <TouchableOpacity
                key={`${session}-${index}`}
                style={[
                    styles.timeSlot,
                    isSelected && styles.timeSlotSelected,
                    isBooked && styles.timeSlotBooked,
                    isPassed && styles.timeSlotPassed,
                    !isSelectable && styles.timeSlotDisabled,
                ]}
                onPress={() => isSelectable && onTimeSelect(time)}
                disabled={!isSelectable}>
                <Text
                    style={[
                        styles.timeText,
                        isSelected && styles.timeTextSelected,
                        isBooked && styles.timeTextBooked,
                        isPassed && styles.timeTextPassed,
                        !isSelectable && styles.timeTextDisabled,
                    ]}>
                    {timeDisplay}
                </Text>

                {isSelected && isSelectable && (
                    <MaterialIcons name="check-circle" size={16} color="#fff" style={styles.selectedIcon} />
                )}

                {isBooked && <MaterialIcons name="block" size={16} color="#999" style={styles.bookedIcon} />}

                {isPassed && !isBooked && (
                    <MaterialIcons name="access-time" size={16} color="#999" style={styles.passedIcon} />
                )}

                {!isAvailable && !isBooked && !isPassed && (
                    <MaterialIcons name="cancel" size={16} color="#ccc" style={styles.unavailableIcon} />
                )}
            </TouchableOpacity>
        );
    };

    return (
        <View>
            {/* Buổi sáng */}
            {morningSlots.length > 0 && (
                <View style={styles.timeSession}>
                    <Text style={styles.timeSessionTitle}>Buổi sáng</Text>
                    <View style={styles.timeGrid}>
                        {morningSlots.map((time, index) =>
                            renderTimeSlot(time, index, 'morning')
                        )}
                    </View>
                </View>
            )}

            {/* Buổi chiều */}
            {afternoonSlots.length > 0 && (
                <View style={styles.timeSession}>
                    <Text style={styles.timeSessionTitle}>Buổi chiều</Text>
                    <View style={styles.timeGrid}>
                        {afternoonSlots.map((time, index) =>
                            renderTimeSlot(time, index, 'afternoon')
                        )}
                    </View>
                </View>
            )}

            {/* Legend giải thích các trạng thái */}
            <View style={styles.legendContainer}>
                <View style={styles.legendItem}>
                    <View style={[styles.legendColor, styles.legendAvailable]} />
                    <Text style={styles.legendText}>Có sẵn</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendColor, styles.legendBooked]} />
                    <Text style={styles.legendText}>Đã đặt</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendColor, styles.legendPassed]} />
                    <Text style={styles.legendText}>Đã qua</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendColor, styles.legendSelected]} />
                    <Text style={styles.legendText}>Đã chọn</Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    loadingSlotsContainer: {
        alignItems: 'center',
        padding: 20,
    },
    loadingSlotsText: {
        marginTop: 8,
        fontSize: 14,
        color: '#666',
    },
    noSlotsContainer: {
        alignItems: 'center',
        padding: 40,
    },
    noSlotsText: {
        fontSize: 16,
        color: '#666',
        marginTop: 16,
        textAlign: 'center',
    },
    noSlotsSubText: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
    },
    timeSession: {
        marginBottom: 20,
    },
    timeSessionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    timeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    timeSlot: {
        width: '48%',
        padding: 12,
        marginBottom: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    timeSlotSelected: {
        backgroundColor: '#2E86DE',
        borderColor: '#2E86DE',
    },
    timeSlotBooked: {
        backgroundColor: '#ccc',
        borderColor: '#e0e0e0',
        opacity: 0.6,
    },
    timeSlotPassed: {
        backgroundColor: '#f0f0f0',
        borderColor: '#d0d0d0',
        opacity: 0.5,
    },
    timeSlotDisabled: {
        backgroundColor: '#f9f9f9',
        borderColor: '#f0f0f0',
        opacity: 0.4,
    },
    timeText: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
    timeTextSelected: {
        color: '#fff',
    },
    timeTextBooked: {
        color: '#999',
        textDecorationLine: 'line-through',
    },
    timeTextPassed: {
        color: '#999',
        textDecorationLine: 'line-through',
    },
    timeTextDisabled: {
        color: '#ccc',
    },
    selectedIcon: {
        marginLeft: 4,
    },
    bookedIcon: {
        marginLeft: 4,
    },
    passedIcon: {
        marginLeft: 4,
    },
    unavailableIcon: {
        marginLeft: 4,
    },
    legendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 4,
    },
    legendColor: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 4,
    },
    legendAvailable: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    legendBooked: {
        backgroundColor: '#ccc',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    legendPassed: {
        backgroundColor: '#f0f0f0',
        borderWidth: 1,
        borderColor: '#d0d0d0',
    },
    legendSelected: {
        backgroundColor: '#2E86DE',
    },
    legendText: {
        fontSize: 10,
        color: '#666',
    },
});