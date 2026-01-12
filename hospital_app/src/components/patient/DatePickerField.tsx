import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

interface DatePickerFieldProps {
    label: string;
    value: string;
    showDatePicker: boolean;
    onPress: () => void;
    onChange: (event: any, date?: Date) => void;
}

export const DatePickerField: React.FC<DatePickerFieldProps> = ({
    label,
    value,
    showDatePicker,
    onPress,
    onChange,
}) => (
    <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>{label}</Text>
        <TouchableOpacity style={styles.input} onPress={onPress}>
            <Text style={value ? styles.inputText : styles.placeholderText}>
                {value || 'Chọn ngày sinh'}
            </Text>
        </TouchableOpacity>
        {showDatePicker && (
            <DateTimePicker
                value={value ? new Date(value) : new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onChange}
                maximumDate={new Date()}
            />
        )}
    </View>
);

const styles = StyleSheet.create({
    inputContainer: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1C1C1E',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E5E5EA',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#FFFFFF',
    },
    inputText: {
        color: '#1C1C1E',
    },
    placeholderText: {
        color: '#8E8E93',
    },
});