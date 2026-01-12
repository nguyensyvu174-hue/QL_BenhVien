import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';


interface PaymentSummaryProps {
    doctor: IDoctor;
}

export const PaymentSummary: React.FC<PaymentSummaryProps> = ({ doctor }) => {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Thông tin thanh toán</Text>
            <View style={styles.paymentSummary}>
                <View style={styles.paymentRow}>
                    <Text style={styles.paymentLabel}>Phí khám bệnh</Text>
                    <Text style={styles.paymentValue}>
                        {new Intl.NumberFormat('vi-VN').format(doctor.consultationFee)} VND
                    </Text>
                </View>
                <View style={styles.paymentRow}>
                    <Text style={styles.paymentLabel}>Phí đặt lịch</Text>
                    <Text style={styles.paymentValue}>0 đ</Text>
                </View>
                <View style={[styles.paymentRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Tổng cộng</Text>
                    <Text style={styles.totalValue}>
                        {new Intl.NumberFormat('vi-VN').format(doctor.consultationFee)} VND
                    </Text>
                </View>
            </View>

            <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
            <TouchableOpacity style={styles.paymentMethod}>
                <View style={styles.paymentMethodLeft}>
                    <MaterialIcons name="credit-card" size={24} color="#2E86DE" />
                    <Text style={styles.paymentMethodText}>Thanh toán tại phòng khám</Text>
                </View>
                <MaterialIcons name="radio-button-checked" size={24} color="#2E86DE" />
            </TouchableOpacity>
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
    paymentSummary: {
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        padding: 16,
        marginBottom: 20,
    },
    paymentRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    paymentLabel: {
        fontSize: 14,
        color: '#666',
    },
    paymentValue: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
    totalRow: {
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
        paddingTop: 12,
        marginTop: 4,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FF6B35',
    },
    paymentMethod: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderWidth: 1,
        borderColor: '#2E86DE',
        borderRadius: 8,
        backgroundColor: '#f0f8ff',
    },
    paymentMethodLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    paymentMethodText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginLeft: 12,
    },
});