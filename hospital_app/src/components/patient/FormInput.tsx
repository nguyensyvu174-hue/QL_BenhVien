import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';


export const FormInput: React.FC<IFormInputProps> = ({
    label,
    value,
    onChange,
    placeholder,
    multiline = false,
    keyboardType = 'default',
    autoCapitalize = 'sentences',
    editable = true,
    selectTextOnFocus = true,
    style,
    ...props
}) => (
    <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>{label}</Text>
        <TextInput
            style={[
                styles.input,
                multiline && styles.multilineInput,
                !editable && styles.disabledInput,
                style
            ]}
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            multiline={multiline}
            numberOfLines={multiline ? 4 : 1}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            editable={editable}
            selectTextOnFocus={selectTextOnFocus}
            {...props}
        />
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
    multilineInput: {
        height: 100,
        textAlignVertical: 'top',
    },
    disabledInput: {
        backgroundColor: '#F2F2F7',
        color: '#8E8E93',
    },
});