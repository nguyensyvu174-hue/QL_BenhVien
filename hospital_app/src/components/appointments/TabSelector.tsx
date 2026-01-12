import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface TabSelectorProps {
    activeTab: 'upcoming' | 'history';
    onTabChange: (tab: 'upcoming' | 'history') => void;
}

export const TabSelector: React.FC<TabSelectorProps> = ({ activeTab, onTabChange }) => {
    return (
        <View style={styles.tabContainer}>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
                onPress={() => onTabChange('upcoming')}
            >
                <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
                    Sắp tới
                </Text>
                {activeTab === 'upcoming' && <View style={styles.tabIndicator} />}
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.tab, activeTab === 'history' && styles.activeTab]}
                onPress={() => onTabChange('history')}
            >
                <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
                    Lịch sử
                </Text>
                {activeTab === 'history' && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        marginVertical: 16,
        borderRadius: 12,
        padding: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 8,
        position: 'relative',
    },
    activeTab: {
        backgroundColor: '#FFF',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#666',
    },
    activeTabText: {
        color: '#4ECDC4',
        fontWeight: '600',
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 2,
        height: 3,
        width: '60%',
        backgroundColor: '#4ECDC4',
        borderRadius: 2,
    },
});