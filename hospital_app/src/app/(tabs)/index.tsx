import React, { useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    RefreshControl,
    ActivityIndicator,
    Dimensions,
    TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useHomeData } from '@/hooks/useHomeData';
import { useCurrentApp } from '@/context/app.context';
import { DepartmentCard } from '@/components/home/DepartmentCard';
import { AppointmentCard } from '@/components/home/AppointmentCard';
import { DoctorCard } from '@/components/home/DoctorCard';
import { QuickActions } from '@/components/home/QuickActions';

import { Header } from '@/components/home/Header';
import { SearchBar } from '@/components/home/SearchBar';



const { width: screenWidth } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState<string>('');
    const { appState } = useCurrentApp();
    const {
        refreshing,
        departments,

        appointments,
        loadingAppointments,
        onRefresh,
        getDoctorsCount,
        getExperiencedDoctors
    } = useHomeData();

    const renderDepartments = () => (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Chuyên khoa</Text>
                <TouchableOpacity onPress={() => alert('me')}>
                    <Text style={styles.seeAllText}>Xem tất cả</Text>
                </TouchableOpacity>
            </View>
            <FlatList
                data={departments}
                renderItem={({ item }: { item: IDepartment }) => (
                    <DepartmentCard item={item} doctorsCount={getDoctorsCount(item.id)} />
                )}
                keyExtractor={(item: IDepartment) => item.id.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.departmentsContainer}
                snapToInterval={screenWidth * 0.8 + 16}
                decelerationRate="fast"
            />
        </View>
    );

    const renderUpcomingAppointments = () => {
        if (loadingAppointments) {
            return (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Lịch hẹn sắp tới</Text>
                    </View>
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#2D6A4F" />
                        <Text style={styles.loadingText}>Đang tải lịch hẹn...</Text>
                    </View>
                </View>
            );
        }

        if (appointments.length === 0) {
            return (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Lịch hẹn sắp tới</Text>
                    </View>
                    <View style={styles.emptyState}>
                        <Ionicons name="calendar-outline" size={48} color="#CCC" />
                        <Text style={styles.emptyStateText}>
                            Không có lịch hẹn nào sắp tới
                        </Text>
                    </View>
                </View>
            );
        }

        return (
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Lịch hẹn sắp tới</Text>
                    <TouchableOpacity onPress={() => alert('me')}>
                        <Text style={styles.seeAllText}>Xem tất cả</Text>
                    </TouchableOpacity>
                </View>
                {appointments.map((appointment: IAppointment) => (
                    <AppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                    />
                ))}
            </View>
        );
    };

    const renderTopDoctors = () => {
        const experiencedDoctors: IDoctor[] = getExperiencedDoctors();

        if (experiencedDoctors.length === 0) {
            return (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Bác sĩ nổi bật</Text>
                    </View>
                    <View style={styles.emptyState}>
                        <Ionicons name="people-outline" size={48} color="#CCC" />
                        <Text style={styles.emptyStateText}>
                            Hiện chưa có bác sĩ nào trên 30 năm kinh nghiệm
                        </Text>
                    </View>
                </View>
            );
        }

        return (
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Bác sĩ nổi bật</Text>
                    <TouchableOpacity onPress={() => alert('me')}>
                        <Text style={styles.seeAllText}>Xem tất cả</Text>
                    </TouchableOpacity>
                </View>
                <FlatList
                    data={experiencedDoctors}
                    renderItem={({ item }: { item: IDoctor }) => <DoctorCard doctor={item} />}
                    keyExtractor={(item: IDoctor) => item.id.toString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.doctorsContainer}
                />
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={[]}
                renderItem={null}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#2D6A4F']}
                    />
                }
                ListHeaderComponent={
                    <View>
                        <Header
                            data={appState}

                            onAvatarPress={() => alert('me')}
                        />
                        <SearchBar

                        />
                        <QuickActions />
                        {renderDepartments()}
                        {renderUpcomingAppointments()}
                        {renderTopDoctors()}
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    seeAllText: {
        color: '#4ECDC4',
        fontWeight: '600',
        fontSize: 14,
    },
    departmentsContainer: {
        paddingHorizontal: 20,
        paddingRight: 10,
    },
    doctorsContainer: {
        paddingHorizontal: 20,
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    loadingText: {
        marginLeft: 10,
        color: '#666',
        fontSize: 14,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        borderRadius: 16,
    },
    emptyStateText: {
        marginTop: 12,
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
    },
});

export default HomeScreen;