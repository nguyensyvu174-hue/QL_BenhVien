import React, { memo } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';


const { width: screenWidth } = Dimensions.get('window');

interface DepartmentCardProps {
    item: IDepartment;
    doctorsCount: number;
}

export const DepartmentCard: React.FC<DepartmentCardProps> = memo(({ item, doctorsCount }) => {
    return (
        <TouchableOpacity
            style={styles.departmentCard}
            onPress={() => router.navigate({
                pathname: '/(booking)/doctor',
                params: { departmentId: item.id }
            })}
        >
            <Image
                source={{ uri: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=300' }}
                style={styles.departmentImage}
            />
            <View style={styles.departmentOverlay} />
            <View style={styles.departmentContent}>
                <Text style={styles.departmentName}>{item.name}</Text>
                <Text style={styles.departmentDescription} numberOfLines={2}>
                    {item.description}
                </Text>
                <View style={styles.doctorCount}>
                    <Ionicons name="people" size={14} color="#FFF" />
                    <Text style={styles.doctorCountText}>{doctorsCount} bác sĩ</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    departmentCard: {
        width: screenWidth * 0.8,
        height: 160,
        borderRadius: 20,
        marginRight: 16,
        overflow: 'hidden',
        position: 'relative',
    },
    departmentImage: {
        width: '100%',
        height: '100%',
    },
    departmentOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    departmentContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
    },
    departmentName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFF',
        marginBottom: 4,
    },
    departmentDescription: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.9)',
        marginBottom: 8,
        lineHeight: 16,
    },
    doctorCount: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    doctorCountText: {
        fontSize: 12,
        color: '#FFF',
        marginLeft: 4,
        fontWeight: '500',
    },
});