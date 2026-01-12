// components/CustomInput.tsx
import React, { useState } from 'react';
import {
    View,
    TextInput,
    Text,
    TouchableOpacity,
    Modal,
    FlatList,
    StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const styles = StyleSheet.create({
    inputWrapper: {
        marginBottom: 16,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f8f8',
        borderWidth: 1,
        borderColor: '#e1e1e1',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 56,
    },
    inputError: {
        borderColor: '#ff3b30',
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#1a1a1a',
        height: '100%',
    },
    selectInput: {
        flex: 1,
        fontSize: 16,
        color: '#1a1a1a',
        paddingVertical: 16,
    },
    errorText: {
        color: '#ff3b30',
        fontSize: 12,
        marginTop: 4,
        marginLeft: 8,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        backgroundColor: 'white',
        marginHorizontal: 20,
        borderRadius: 12,
        maxHeight: '60%',
    },
    optionItem: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    optionText: {
        fontSize: 16,
        color: '#1a1a1a',
    },
    selectedOption: {
        backgroundColor: '#f0f8ff',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
});

interface Option {
    label: string;
    value: string;
}

interface CustomInputProps {
    placeholder: string;
    value: string | undefined;
    onChangeText?: (text: string) => void;
    onValueChange?: (value: string) => void;
    secureTextEntry?: boolean;
    keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    icon: keyof typeof Ionicons.glyphMap;
    error?: string;
    touched?: boolean;
    onBlur?: (e: any) => void;
    editable?: boolean;
    type?: 'text' | 'select';
    options?: Option[];
}

const CustomInput: React.FC<CustomInputProps> = ({
    placeholder,
    value,
    onChangeText,
    onValueChange,
    secureTextEntry = false,
    keyboardType = 'default',
    autoCapitalize = 'sentences',
    icon,
    error,
    touched,
    onBlur,
    editable = true,
    type = 'text',
    options = []
}) => {
    const [showOptions, setShowOptions] = useState(false);
    const hasError = error && touched;

    const handleSelect = (optionValue: string) => {
        if (onValueChange) {
            onValueChange(optionValue);
        }
        setShowOptions(false);
    };

    const getSelectedLabel = () => {
        if (!value) return '';
        const selectedOption = options.find(opt => opt.value === value);
        return selectedOption ? selectedOption.label : value;
    };

    if (type === 'select') {
        return (
            <View style={styles.inputWrapper}>
                <TouchableOpacity
                    style={[
                        styles.inputContainer,
                        hasError && styles.inputError
                    ]}
                    onPress={() => setShowOptions(true)}
                    disabled={!editable}
                >
                    <Ionicons name={icon} size={20} color="#666" style={styles.inputIcon} />
                    <Text style={styles.selectInput}>
                        {value ? getSelectedLabel() : placeholder}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#666" />
                </TouchableOpacity>

                <Modal
                    visible={showOptions}
                    animationType="slide"
                    transparent={true}
                    onRequestClose={() => setShowOptions(false)}
                >
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Chọn {placeholder}</Text>
                                <TouchableOpacity onPress={() => setShowOptions(false)}>
                                    <Ionicons name="close" size={24} color="#666" />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={options}
                                keyExtractor={(item) => item.value}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={[
                                            styles.optionItem,
                                            value === item.value && styles.selectedOption
                                        ]}
                                        onPress={() => handleSelect(item.value)}
                                    >
                                        <Text style={styles.optionText}>{item.label}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </Modal>

                {hasError && (
                    <Text style={styles.errorText}>{error}</Text>
                )}
            </View>
        );
    }

    return (
        <View style={styles.inputWrapper}>
            <View style={[
                styles.inputContainer,
                hasError && styles.inputError
            ]}>
                <Ionicons name={icon} size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={secureTextEntry}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    placeholderTextColor="#999"
                    onBlur={onBlur}
                    editable={editable}
                />
            </View>
            {hasError && (
                <Text style={styles.errorText}>{error}</Text>
            )}
        </View>
    );
};

export default CustomInput;