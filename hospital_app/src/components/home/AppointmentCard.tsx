import React, { memo } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { processImageUrl } from '@/utils/imageUtils';
import { formatDate, formatTime, getStatusText, getStatusColor } from '@/utils/formatters';


interface AppointmentCardProps {
    appointment: IAppointment;
}

export const AppointmentCard: React.FC<AppointmentCardProps> = memo(({ appointment }) => {
    return (
        <TouchableOpacity
            style={styles.appointmentCard}
            onPress={() => router.navigate('/(tabs)/appointments')}
        >
            <View style={styles.appointmentHeader}>
                <View style={styles.doctorImage}>
                    {appointment.Doctor.avatar ? (
                        <Image
                            source={{ uri: processImageUrl(appointment.Doctor.avatar) || undefined }}
                            style={styles.avatarImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <Ionicons name="person-circle" size={70} color="#E8F5E8" />
                    )}
                </View>
                <View style={styles.appointmentInfo}>
                    <Text style={styles.doctorName}>
                        {appointment.Doctor?.fullName || 'BS. Chưa xác định'}
                    </Text>
                    <Text style={styles.appointmentSpecialty}>
                        {appointment.Doctor?.specialization || appointment.Department?.name || 'Chuyên khoa'}
                    </Text>
                    <View style={styles.timeItem}>
                        <MaterialIcons name="date-range" size={16} color="#666" />
                        <Text style={styles.timeText}>
                            {formatDate(appointment.appointmentDate)}
                        </Text>
                    </View>
                    <View style={styles.timeItem}>
                        <MaterialIcons name="access-time" size={16} color="#666" />
                        <Text style={styles.timeText}>{formatTime(appointment.appointmentTime)}</Text>
                    </View>
                </View>
                <View style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(appointment.status) }
                ]}>
                    <Text style={styles.statusText}>
                        {getStatusText(appointment.status)}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
});

const styles = StyleSheet.create({
    appointmentCard: {
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        marginBottom: 12,
        padding: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    appointmentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    doctorImage: {
        marginRight: 12,
    },
    avatarImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
    },
    appointmentInfo: {
        flex: 1,
    },
    doctorName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2D6A4F',
        marginBottom: 2,
    },
    appointmentSpecialty: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    timeItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    timeText: {
        marginLeft: 6,
        fontSize: 13,
        color: '#666',
        fontWeight: '500',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        marginLeft: 8,
    },
    statusText: {
        color: '#FFF',
        fontSize: 11,
        fontWeight: 'bold',
    },
});