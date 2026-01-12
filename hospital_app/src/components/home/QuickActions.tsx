import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';


export const QuickActions: React.FC = () => {
    const actions: IQuickAction[] = [
        {
            icon: 'medical',
            color: '#4ECDC4',
            text: 'Khoa',
            onPress: () => alert('me')
        },
        {
            icon: 'calendar',
            color: '#FF6B6B',
            text: 'Đặt lịch',
            onPress: () => router.navigate('/(booking)/deparment')
        },
        {
            icon: 'document-text',
            color: '#45B7D1',
            text: 'Hồ sơ',
            onPress: () => alert('me')
        },
        {
            icon: 'location',
            color: '#9B59B6',
            text: 'Chi nhánh',
            onPress: () => alert('me')
        },
    ];

    return (
        <View style={styles.quickActions}>
            {actions.map((action, index) => (
                <TouchableOpacity
                    key={index}
                    style={styles.quickAction}
                    onPress={action.onPress}
                >
                    <View style={[styles.quickActionIcon, { backgroundColor: action.color }]}>
                        <Ionicons name={action.icon} size={24} color="#FFF" />
                    </View>
                    <Text style={styles.quickActionText}>{action.text}</Text>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 20,
        marginBottom: 10,
    },
    quickAction: {
        alignItems: 'center',
        flex: 1,
    },
    quickActionIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    quickActionText: {
        fontSize: 12,
        color: '#333',
        fontWeight: '600',
        textAlign: 'center',
    },
});