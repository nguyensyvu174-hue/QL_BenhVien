import React from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { generateWeekDates, getWeekDays } from '@/utils/bookingUtils';
import { MaterialIcons } from '@expo/vector-icons';

interface DateSelectorProps {
    selectedDate: Date;
    onDateSelect: (date: Date) => void;
    showDatePicker: boolean;
    onShowDatePicker: (show: boolean) => void;
    onDateChange: (event: any, date?: Date) => void;
    formatDateForDisplay: (date: Date) => string;
}

export const DateSelector: React.FC<DateSelectorProps> = ({
    selectedDate,
    onDateSelect,
    showDatePicker,
    onShowDatePicker,
    onDateChange,
    formatDateForDisplay,
}) => {
    const dates = generateWeekDates();
    const weekDays = getWeekDays();

    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Chọn ngày khám</Text>

            <Text style={styles.selectedDateText}>
                {formatDateForDisplay(selectedDate)}
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datesScroll}>
                {dates.map((date, index) => {
                    const isSelected = date.toDateString() === selectedDate.toDateString();
                    const isPast = +date < new Date().setHours(0, 0, 0, 0);

                    return (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.dateItem,
                                isSelected && styles.dateItemSelected,
                                isPast && styles.dateItemDisabled,
                            ]}
                            onPress={() => !isPast && onDateSelect(date)}
                            disabled={isPast}
                        >
                            <Text
                                style={[
                                    styles.weekDay,
                                    isSelected && styles.weekDaySelected,
                                    isPast && styles.textDisabled,
                                ]}>
                                {weekDays[date.getDay()]}
                            </Text>
                            <Text
                                style={[
                                    styles.day,
                                    isSelected && styles.daySelected,
                                    isPast && styles.textDisabled,
                                ]}>
                                {date.getDate()}
                            </Text>
                            <Text
                                style={[
                                    styles.month,
                                    isSelected && styles.monthSelected,
                                    isPast && styles.textDisabled,
                                ]}>
                                Tháng {date.getMonth() + 1}
                            </Text>
                            {isPast && <Text style={styles.unavailableText}>✗</Text>}
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <TouchableOpacity
                style={styles.calendarButton}
                onPress={() => onShowDatePicker(true)}>
                <MaterialIcons name="calendar-today" size={20} color="#2E86DE" />
                <Text style={styles.calendarButtonText}>Chọn ngày khác</Text>
            </TouchableOpacity>

            {showDatePicker && (
                <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
                    minimumDate={new Date()}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    section: {
        backgroundColor: '#fff',
        marginTop: 8,
        paddingHorizontal: 16,
        paddingVertical: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 16,
    },
    selectedDateText: {
        fontSize: 16,
        color: '#2E86DE',
        fontWeight: '600',
        marginBottom: 12,
        textAlign: 'center',
    },
    datesScroll: {
        flexDirection: 'row',
    },
    dateItem: {
        alignItems: 'center',
        padding: 12,
        marginRight: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        minWidth: 70,
    },
    dateItemSelected: {
        backgroundColor: '#2E86DE',
        borderColor: '#2E86DE',
    },
    dateItemDisabled: {
        backgroundColor: '#f5f5f5',
        borderColor: '#e0e0e0',
    },
    weekDay: {
        fontSize: 12,
        color: '#666',
        marginBottom: 4,
    },
    weekDaySelected: {
        color: '#fff',
    },
    day: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 2,
    },
    daySelected: {
        color: '#fff',
    },
    month: {
        fontSize: 10,
        color: '#999',
    },
    monthSelected: {
        color: '#fff',
    },
    textDisabled: {
        color: '#999',
    },
    unavailableText: {
        fontSize: 10,
        color: '#ff4444',
        marginTop: 2,
    },
    calendarButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderWidth: 1,
        borderColor: '#2E86DE',
        borderRadius: 8,
        marginTop: 12,
    },
    calendarButtonText: {
        color: '#2E86DE',
        fontWeight: '600',
        marginLeft: 8,
    },
});