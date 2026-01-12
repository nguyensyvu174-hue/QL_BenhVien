import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    TextInput,
    Alert,
    Platform,
    RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
// Import context
import { DoctorCard } from '@/components/reviews/DoctorCard';
import { useCurrentApp } from '@/context/app.context';
import { useFocusEffect } from '@react-navigation/native';

const DoctorSelectionScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const departmentId = params.departmentId ? Number(params.departmentId) : null;

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState<IDoctor | null>(null);

    // Sử dụng context thay vì state local và API calls
    const {
        getDoctorsByDepartment,
        doctors,
        departmentLoading,
        refreshDoctorData,

    } = useCurrentApp();

    // Lấy danh sách bác sĩ theo khoa từ context
    const departmentDoctors = useMemo(() => {
        if (!departmentId) return [];
        return getDoctorsByDepartment(departmentId);
    }, [departmentId, doctors, getDoctorsByDepartment]);

    // Lọc bác sĩ theo search query
    const filteredDoctors = useMemo(() => {
        if (!searchQuery.trim()) return departmentDoctors;

        const query = searchQuery.toLowerCase().trim();
        return departmentDoctors.filter((doctor: any) =>
            doctor.fullName.toLowerCase().includes(query) ||
            doctor.specialization.toLowerCase().includes(query) ||
            doctor.qualification?.toLowerCase().includes(query)
        );
    }, [departmentDoctors, searchQuery]);

    // Refresh dữ liệu nếu cần (ví dụ: pull to refresh)
    const handleRefresh = async () => {
        try {
            await refreshDoctorData();
        } catch (error) {
            console.log('Error refreshing data:', error);
            Alert.alert('Lỗi', 'Không thể làm mới dữ liệu');
        }
    };
    useFocusEffect(
        React.useCallback(() => {
            handleRefresh();
        }, [departmentId])
    );
    const handleBookAppointment = () => {
        if (!selectedDoctor) return;

        router.navigate({
            pathname: '/(booking)/home',
            params: {
                doctorId: selectedDoctor.id,
                departmentId: departmentId
            }
        });
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
            >
                <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
            </TouchableOpacity>
            <View style={styles.headerTitle}>
                <Text style={styles.title}>Chọn bác sĩ</Text>
                <Text style={styles.subtitle}>
                    {filteredDoctors.length} bác sĩ có sẵn
                    {departmentDoctors.length !== filteredDoctors.length &&
                        ` (trong tổng số ${departmentDoctors.length})`}
                </Text>
            </View>
            {/* Nút refresh */}
            <TouchableOpacity
                style={styles.refreshButton}
                onPress={handleRefresh}
                disabled={departmentLoading}
            >
                <Ionicons
                    name="refresh"
                    size={20}
                    color={departmentLoading ? "#999" : "#2D6A4F"}
                />
            </TouchableOpacity>
        </View>
    );

    const renderSearchBar = () => (
        <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" />
            <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm bác sĩ theo tên, chuyên môn..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#999"
            />
            {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
            )}
        </View>
    );

    const renderDoctorList = () => {
        if (departmentLoading && departmentDoctors.length === 0) {
            return (
                <View style={styles.loadingContainer}>
                    <Ionicons name="medical" size={40} color="#4ECDC4" />
                    <Text style={styles.loadingText}>Đang tải danh sách bác sĩ...</Text>
                </View>
            );
        }

        if (!departmentId) {
            return (
                <View style={styles.emptyState}>
                    <Ionicons name="warning" size={60} color="#FF6B6B" />
                    <Text style={styles.emptyStateText}>Không tìm thấy thông tin khoa</Text>
                    <Text style={styles.emptyStateSubtext}>
                        Vui lòng quay lại và chọn khoa phòng
                    </Text>
                </View>
            );
        }

        if (filteredDoctors.length === 0) {
            return (
                <View style={styles.emptyState}>
                    <Ionicons name="search-outline" size={60} color="#DDD" />
                    <Text style={styles.emptyStateText}>
                        {searchQuery ? 'Không tìm thấy bác sĩ phù hợp' : 'Không có bác sĩ trong khoa này'}
                    </Text>
                    <Text style={styles.emptyStateSubtext}>
                        {searchQuery
                            ? 'Hãy thử thay đổi từ khóa tìm kiếm'
                            : 'Vui lòng thử lại sau hoặc chọn khoa khác'
                        }
                    </Text>
                </View>
            );
        }

        return filteredDoctors.map((doctor: any) => (
            <DoctorCard
                key={doctor.id}
                doctor={doctor}
                isSelected={selectedDoctor?.id === doctor.id}
                onSelect={setSelectedDoctor}
                showRating={true}
            />
        ));
    };

    const renderContinueButton = () => {
        if (!selectedDoctor) return null;

        return (
            <View style={styles.footer}>
                <View style={styles.selectedDoctorInfo}>
                    <View style={styles.doctorDetails}>
                        <Text style={styles.selectedDoctorName} numberOfLines={1}>
                            {selectedDoctor.fullName}
                        </Text>
                        <Text style={styles.selectedDoctorSpecialty} numberOfLines={1}>
                            {selectedDoctor.specialization}
                        </Text>
                    </View>
                    <Text style={styles.selectedDoctorPrice}>
                        {new Intl.NumberFormat('vi-VN').format(selectedDoctor.consultationFee || 0)} VNĐ
                    </Text>
                </View>
                <TouchableOpacity
                    style={styles.continueButton}
                    onPress={handleBookAppointment}
                >
                    <Text style={styles.continueButtonText}>Đặt lịch ngay</Text>
                    <Ionicons name="calendar" size={20} color="#FFF" />
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

            {renderHeader()}
            {renderSearchBar()}

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={departmentLoading}
                        onRefresh={handleRefresh}
                        colors={['#4ECDC4']}
                        tintColor={'#4ECDC4'}
                    />
                }
            >
                {renderDoctorList()}
            </ScrollView>

            {renderContinueButton()}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: '#F8F9FA',
    },
    backButton: {
        padding: 8,
        marginRight: 12,
    },
    refreshButton: {
        padding: 8,
        marginLeft: 12,
    },
    headerTitle: {
        flex: 1,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        marginBottom: 12,
        padding: 15,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        marginRight: 10,
        fontSize: 16,
        color: '#333',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 120,
    },
    loadingContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyStateText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#666',
        marginTop: 16,
        textAlign: 'center',
    },
    emptyStateSubtext: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFF',
        paddingHorizontal: 20,
        paddingVertical: 16,
        paddingBottom: Platform.OS === 'ios' ? 34 : 16,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
    },
    selectedDoctorInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    doctorDetails: {
        flex: 1,
        marginRight: 12,
    },
    selectedDoctorName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#2D6A4F',
    },
    selectedDoctorSpecialty: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    selectedDoctorPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#4ECDC4',
    },
    continueButton: {
        backgroundColor: '#4ECDC4',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 12,
        shadowColor: '#4ECDC4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    continueButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginRight: 8,
    },
});

export default DoctorSelectionScreen;