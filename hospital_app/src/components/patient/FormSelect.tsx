import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import RNPickerSelect from 'react-native-picker-select';

export const FormSelect: React.FC<IFormSelectProps> = ({
    label,
    value,
    onValueChange,
    items,
    placeholder
}) => (
    <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>{label}</Text>
        <View style={styles.selectContainer}>
            <RNPickerSelect
                value={value}
                onValueChange={onValueChange}
                items={items}
                placeholder={placeholder}
                style={pickerSelectStyles}
            />
        </View>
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
    selectContainer: {
        borderWidth: 1,
        borderColor: '#E5E5EA',
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
    },
});

const pickerSelectStyles = StyleSheet.create({
    inputIOS: {
        fontSize: 16,
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderWidth: 0,
        color: '#1C1C1E',
        paddingRight: 30,
    },
    inputAndroid: {
        fontSize: 16,
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderWidth: 0,
        color: '#1C1C1E',
        paddingRight: 30,
    },
});