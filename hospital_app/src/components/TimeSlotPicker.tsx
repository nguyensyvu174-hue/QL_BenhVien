import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    StyleSheet,
    ScrollView
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { getAvailableSlotsAPI } from '@/utils/api';

interface TimeSlotPickerProps {
    doctorId: number;
    appointmentDate: string;
    currentTime: string;
    onTimeSelect: (time: string) => void;
}

const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({
    doctorId,
    appointmentDate,
    currentTime,
    onTimeSelect
}) => {
    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [bookedSlots, setBookedSlots] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedTime, setSelectedTime] = useState(currentTime);

    // Lấy khung giờ trống từ API
    const fetchAvailableSlots = async () => {
        if (!doctorId) return;

        setLoading(true);
        try {
            const date = appointmentDate; // Đã ở định dạng YYYY-MM-DD
            const res = await getAvailableSlotsAPI({ doctorId, date });

            if (res.success) {
                setAvailableSlots(res.availableSlots || []);
                setBookedSlots(res.bookedSlots || []);
            } else {
                Alert.alert('Lỗi', res.message || 'Không thể tải khung giờ trống');
                setAvailableSlots([]);
                setBookedSlots([]);
            }
        } catch (error) {
            console.error('Error fetching slots:', error);
            Alert.alert('Lỗi', 'Không thể tải khung giờ trống');
            setAvailableSlots([]);
            setBookedSlots([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAvailableSlots();
    }, [doctorId, appointmentDate]);

    // Hàm kiểm tra slot có bị booked không
    const isSlotBooked = (time: string) => {
        const normalizeTime = (timeStr: string) => {
            if (timeStr.includes(':') && timeStr.split(':').length === 3) {
                const [hours, minutes] = timeStr.split(':');
                return `${hours}:${minutes}`;
            }
            return timeStr;
        };

        const normalizedTime = normalizeTime(time);
        return bookedSlots.some((bookedTime: string) =>
            normalizeTime(bookedTime) === normalizedTime && time !== currentTime
        );
    };

    // Hàm kiểm tra slot có available không
    const isSlotAvailable = (time: string) => {
        return availableSlots.includes(time) || time === currentTime;
    };

    // Hàm kiểm tra slot đã qua giờ hiện tại
    const isSlotPassed = (time: string) => {
        const now = new Date();
        const selected = new Date(appointmentDate);

        // Chỉ kiểm tra nếu là ngày hôm nay
        if (now.toDateString() !== selected.toDateString()) {
            return false;
        }

        const [hours, minutes] = time.split(':').map(Number);
        const slotTime = new Date();
        slotTime.setHours(hours, minutes, 0, 0);

        const currentTime = new Date();

        return slotTime < currentTime;
    };

    // Hàm kiểm tra slot có thể chọn được không
    const isSlotSelectable = (time: string) => {
        return isSlotAvailable(time) && !isSlotBooked(time) && !isSlotPassed(time);
    };

    const handleTimeSelect = (time: string) => {
        if (isSlotSelectable(time)) {
            setSelectedTime(time);
            onTimeSelect(time);
        }
    };

    // Format time slot để hiển thị
    const formatTimeSlot = (time: string) => {
        const [hours, minutes] = time.split(':');
        const startTime = new Date();
        startTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        const endTime = new Date(startTime.getTime() + 30 * 60000);

        const formatTime = (date: Date) => {
            return date.toTimeString().slice(0, 5);
        };

        return `${formatTime(startTime)} - ${formatTime(endTime)}`;
    };

    // Kiểm tra xem một time slot có phải là buổi sáng không
    const isMorningSlot = (time: string) => {
        const hour = parseInt(time.split(':')[0]);
        return hour < 12;
    };

    // Tạo danh sách tất cả các slot có thể có trong ngày
    const getAllPossibleSlots = () => {
        const slots = [];
        // Tạo các slot từ 8:00 đến 17:00, mỗi slot 30 phút
        for (let hour = 8; hour <= 17; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                if (hour === 17 && minute > 0) break;
                const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                slots.push(time);
            }
        }
        return slots;
    };

    const renderTimeSlots = () => {
        if (loading) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#2E86DE" />
                    <Text style={styles.loadingText}>Đang tải khung giờ...</Text>
                </View>
            );
        }

        const allPossibleSlots = getAllPossibleSlots();

        if (availableSlots.length === 0 && bookedSlots.length === 0) {
            return (
                <View style={styles.noSlotsContainer}>
                    <Icon name="schedule" size={48} color="#ccc" />
                    <Text style={styles.noSlotsText}>Không có khung giờ khả dụng</Text>
                    <Text style={styles.noSlotsSubText}>
                        Vui lòng chọn ngày khác hoặc liên hệ phòng khám
                    </Text>
                </View>
            );
        }

        // Nhóm các khung giờ theo buổi
        const morningSlots = allPossibleSlots.filter(slot => isMorningSlot(slot));
        const afternoonSlots = allPossibleSlots.filter(slot => !isMorningSlot(slot));

        return (
            <View>
                {/* Buổi sáng */}
                {morningSlots.length > 0 && (
                    <View style={styles.timeSession}>
                        <Text style={styles.timeSessionTitle}>Buổi sáng</Text>
                        <View style={styles.timeGrid}>
                            {morningSlots.map((time, index) => {
                                const timeDisplay = formatTimeSlot(time);
                                const isSelected = selectedTime === time;
                                const isBooked = isSlotBooked(time);
                                const isAvailable = isSlotAvailable(time);
                                const isPassed = isSlotPassed(time);
                                const isSelectable = isSlotSelectable(time);
                                const isCurrentTime = time === currentTime;

                                return (
                                    <TouchableOpacity
                                        key={`morning-${index}`}
                                        style={[
                                            styles.timeSlot,
                                            isSelected && styles.timeSlotSelected,
                                            isBooked && styles.timeSlotBooked,
                                            isPassed && styles.timeSlotPassed,
                                            !isSelectable && styles.timeSlotDisabled,
                                            isCurrentTime && styles.timeSlotCurrent
                                        ]}
                                        onPress={() => handleTimeSelect(time)}
                                        disabled={!isSelectable}
                                    >
                                        <Text style={[
                                            styles.timeText,
                                            isSelected && styles.timeTextSelected,
                                            isBooked && styles.timeTextBooked,
                                            isPassed && styles.timeTextPassed,
                                            !isSelectable && styles.timeTextDisabled,
                                            isCurrentTime && styles.timeTextCurrent
                                        ]}>
                                            {timeDisplay}
                                        </Text>

                                        {isSelected && isSelectable && (
                                            <Icon name="check-circle" size={16} color="#fff" style={styles.selectedIcon} />
                                        )}

                                        {isBooked && !isCurrentTime && (
                                            <Icon name="block" size={16} color="#999" style={styles.bookedIcon} />
                                        )}

                                        {isPassed && !isBooked && (
                                            <Icon name="access-time" size={16} color="#999" style={styles.passedIcon} />
                                        )}

                                        {isCurrentTime && (
                                            <Icon name="schedule" size={16} color="#FFA000" style={styles.currentIcon} />
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                )}

                {/* Buổi chiều */}
                {afternoonSlots.length > 0 && (
                    <View style={styles.timeSession}>
                        <Text style={styles.timeSessionTitle}>Buổi chiều</Text>
                        <View style={styles.timeGrid}>
                            {afternoonSlots.map((time, index) => {
                                const timeDisplay = formatTimeSlot(time);
                                const isSelected = selectedTime === time;
                                const isBooked = isSlotBooked(time);
                                const isAvailable = isSlotAvailable(time);
                                const isPassed = isSlotPassed(time);
                                const isSelectable = isSlotSelectable(time);
                                const isCurrentTime = time === currentTime;

                                return (
                                    <TouchableOpacity
                                        key={`afternoon-${index}`}
                                        style={[
                                            styles.timeSlot,
                                            isSelected && styles.timeSlotSelected,
                                            isBooked && styles.timeSlotBooked,
                                            isPassed && styles.timeSlotPassed,
                                            !isSelectable && styles.timeSlotDisabled,
                                            isCurrentTime && styles.timeSlotCurrent
                                        ]}
                                        onPress={() => handleTimeSelect(time)}
                                        disabled={!isSelectable}
                                    >
                                        <Text style={[
                                            styles.timeText,
                                            isSelected && styles.timeTextSelected,
                                            isBooked && styles.timeTextBooked,
                                            isPassed && styles.timeTextPassed,
                                            !isSelectable && styles.timeTextDisabled,
                                            isCurrentTime && styles.timeTextCurrent
                                        ]}>
                                            {timeDisplay}
                                        </Text>

                                        {isSelected && isSelectable && (
                                            <Icon name="check-circle" size={16} color="#fff" style={styles.selectedIcon} />
                                        )}

                                        {isBooked && !isCurrentTime && (
                                            <Icon name="block" size={16} color="#999" style={styles.bookedIcon} />
                                        )}

                                        {isPassed && !isBooked && (
                                            <Icon name="access-time" size={16} color="#999" style={styles.passedIcon} />
                                        )}

                                        {isCurrentTime && (
                                            <Icon name="schedule" size={16} color="#FFA000" style={styles.currentIcon} />
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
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
                        <View style={[styles.legendColor, styles.legendCurrent]} />
                        <Text style={styles.legendText}>Giờ hiện tại</Text>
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

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Chọn giờ hẹn mới</Text>
            {renderTimeSlots()}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 16,
        marginVertical: 8,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
    },
    loadingContainer: {
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 8,
        fontSize: 14,
        color: '#666',
    },
    noSlotsContainer: {
        alignItems: 'center',
        padding: 20,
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
        backgroundColor: '#fff',
    },
    timeSlotSelected: {
        backgroundColor: '#2E86DE',
        borderColor: '#2E86DE',
    },
    timeSlotBooked: {
        backgroundColor: '#f5f5f5',
        borderColor: '#e0e0e0',
        opacity: 0.6,
    },
    timeSlotPassed: {
        backgroundColor: '#f9f9f9',
        borderColor: '#f0f0f0',
        opacity: 0.5,
    },
    timeSlotDisabled: {
        backgroundColor: '#f9f9f9',
        borderColor: '#f0f0f0',
        opacity: 0.4,
    },
    timeSlotCurrent: {
        borderColor: '#FFA000',
        borderWidth: 2,
    },
    timeText: {
        fontSize: 12,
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
    timeTextCurrent: {
        color: '#FFA000',
        fontWeight: 'bold',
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
    currentIcon: {
        marginLeft: 4,
    },
    legendContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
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
        marginHorizontal: 6,
        marginVertical: 2,
    },
    legendColor: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 4,
    },
    legendAvailable: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    legendCurrent: {
        backgroundColor: '#FFA000',
        borderWidth: 1,
        borderColor: '#FFA000',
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

export default TimeSlotPicker;