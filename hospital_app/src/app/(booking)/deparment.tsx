import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    TextInput,
    Dimensions,
    Pressable,
} from 'react-native';
import { Ionicons, FontAwesome5, EvilIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCurrentApp } from '@/context/app.context';

const { width: screenWidth } = Dimensions.get('window');

const DepartmentSelectionScreen = () => {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
    const [filteredDepartments, setFilteredDepartments] = useState<any>([]);

    // Sử dụng context thay vì state local
    const {
        departments,
        doctorsCount,
        getDoctorsCount,
        searchDepartments,
        departmentLoading
    } = useCurrentApp();

    // Hàm tìm kiếm khoa sử dụng context
    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.trim() === '') {
            setFilteredDepartments(departments);
        } else {
            const filtered = await searchDepartments(query);
            setFilteredDepartments(filtered);
        }
    };

    // Khởi tạo filtered departments khi departments thay đổi
    useEffect(() => {
        setFilteredDepartments(departments);
    }, [departments]);

    const handleContinue = () => {
        if (!selectedDepartment) return;

        // Navigate to doctor selection screen with department ID
        router.navigate({
            pathname: '/(booking)/doctor',
            params: { departmentId: selectedDepartment }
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
                <Text style={styles.title}>Chọn khoa phòng</Text>
                <Text style={styles.subtitle}>Chọn chuyên khoa bạn muốn khám</Text>
            </View>
        </View>
    );

    const renderSearchBar = () => (
        <View >
            <Pressable
                onPress={() => router.navigate('/(auth)/search')}
                style={styles.searchContainer}>
                <EvilIcons
                    name="search"
                    size={20}
                    color="black"
                />
                <Text style={{
                    color: "#707070"
                }}>Hãy nhập triệu chứng của bạn...</Text>
            </Pressable>
        </View>
    );

    const renderDepartmentGrid = () => {
        if (filteredDepartments.length === 0) {
            return (
                <View style={styles.emptyState}>
                    <Ionicons name="search-outline" size={60} color="#DDD" />
                    <Text style={styles.emptyStateText}>Không tìm thấy khoa phòng phù hợp</Text>
                    <Text style={styles.emptyStateSubtext}>
                        Hãy thử tìm kiếm với từ khóa khác
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.gridContainer}>
                {filteredDepartments.map((department: any) => (
                    <TouchableOpacity
                        key={department.id}
                        style={[
                            styles.departmentGridItem,
                            selectedDepartment === department.id && styles.selectedGridItem
                        ]}
                        onPress={() => setSelectedDepartment(department.id)}
                    >
                        <View style={[
                            styles.gridIconContainer,
                            selectedDepartment === department.id && styles.selectedGridIconContainer
                        ]}>
                            <FontAwesome5
                                name={department.icon || 'stethoscope'}
                                size={24}
                                color={selectedDepartment === department.id ? "#4ECDC4" : "#2D6A4F"}
                            />
                        </View>
                        <Text
                            style={[
                                styles.gridDepartmentName,
                                selectedDepartment === department.id && styles.selectedGridText
                            ]}
                            numberOfLines={2}
                        >
                            {department.name}
                        </Text>

                        {selectedDepartment === department.id && (
                            <View style={styles.gridSelectionIndicator}>
                                <Ionicons name="checkmark-circle" size={20} color="#4ECDC4" />
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    const renderContinueButton = () => {
        if (!selectedDepartment) return null;

        const selectedDept = departments.find((dept: any) => dept.id === selectedDepartment);

        return (
            <View style={styles.footer}>
                <View style={styles.selectedInfo}>
                    <Text style={styles.selectedDepartmentText}>Đã chọn:</Text>
                    <Text style={styles.selectedDepartmentName}>{selectedDept?.name}</Text>
                </View>
                <TouchableOpacity
                    style={styles.continueButton}
                    onPress={handleContinue}
                >
                    <Text style={styles.continueButtonText}>Tiếp tục</Text>
                    <Ionicons name="arrow-forward" size={20} color="#FFF" />
                </TouchableOpacity>
            </View>
        );
    };

    // Hiển thị loading nếu đang tải dữ liệu
    if (departmentLoading && departments.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <Text>Đang tải dữ liệu...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

            {renderHeader()}
            {renderSearchBar()}

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>
                            Tất cả khoa phòng ({filteredDepartments.length})
                        </Text>
                    </View>
                    {renderDepartmentGrid()}
                </View>
            </ScrollView>

            {renderContinueButton()}
        </SafeAreaView>
    );
};

// ===== STYLES =====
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
        marginBottom: 20,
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
        paddingBottom: 100,
    },
    section: {
        marginBottom: 25,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginHorizontal: 20,
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D6A4F',
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 15,
        justifyContent: 'space-between',
    },
    departmentGridItem: {
        width: (screenWidth - 60) / 3, // 3 items per row with padding
        backgroundColor: '#FFF',
        alignItems: 'center',
        padding: 15,
        marginBottom: 15,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderWidth: 2,
        borderColor: 'transparent',
        position: 'relative',
    },
    selectedGridItem: {
        borderColor: '#4ECDC4',
        backgroundColor: '#F0FFFE',
    },
    gridIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 15,
        backgroundColor: '#E8F5F4',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    selectedGridIconContainer: {
        backgroundColor: '#FFF',
        borderWidth: 2,
        borderColor: '#4ECDC4',
    },
    gridDepartmentName: {
        fontSize: 13,
        fontWeight: '600',
        color: 'black',
        textAlign: 'center',
        lineHeight: 16,
    },
    selectedGridText: {
        color: '#4ECDC4',
        fontWeight: '700',
    },
    gridSelectionIndicator: {
        position: 'absolute',
        top: 8,
        right: 8,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFF',
        paddingHorizontal: 20,
        paddingVertical: 16,
        paddingBottom: 34,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 5,
    },
    selectedInfo: {
        marginBottom: 10,
    },
    selectedDepartmentText: {
        fontSize: 12,
        color: '#666',
        marginBottom: 2,
    },
    selectedDepartmentName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2D6A4F',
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
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
        width: '100%',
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
});

export default DepartmentSelectionScreen;