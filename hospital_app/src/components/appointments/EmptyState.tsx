import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

interface EmptyStateProps {
    activeTab: 'upcoming' | 'history';
}

export const EmptyState: React.FC<EmptyStateProps> = ({ activeTab }) => {
    return (
        <View style={styles.emptyState}>
            <Ionicons
                name={activeTab === 'upcoming' ? "calendar-outline" : "time-outline"}
                size={80}
                color="#DDD"
            />
            <Text style={styles.emptyStateTitle}>
                {activeTab === 'upcoming' ? 'Không có lịch hẹn sắp tới' : 'Không có lịch sử'}
            </Text>
            <Text style={styles.emptyStateText}>
                {activeTab === 'upcoming'
                    ? 'Hãy đặt lịch khám để bắt đầu chăm sóc sức khỏe của bạn'
                    : 'Tất cả lịch hẹn đã hoàn thành sẽ xuất hiện ở đây'
                }
            </Text>
            {activeTab === 'upcoming' && (
                <TouchableOpacity
                    style={styles.bookButton}
                    onPress={() => router.navigate('/(booking)/deparment')}
                >
                    <Ionicons name="add" size={20} color="#FFF" />
                    <Text style={styles.bookButtonText}>Đặt lịch ngay</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyStateTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginTop: 16,
        textAlign: 'center',
    },
    emptyStateText: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
        lineHeight: 20,
    },
    bookButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4ECDC4',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
        marginTop: 20,
        shadowColor: '#4ECDC4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    bookButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
});