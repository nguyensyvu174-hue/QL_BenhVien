import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AvatarSectionProps {
    avatar: string | null;
    avatarChanged: boolean;
    loading: boolean;
    onPress: () => void;
}

export const AvatarSection: React.FC<AvatarSectionProps> = ({
    avatar,
    avatarChanged,
    loading,
    onPress,
}) => (
    <View style={styles.avatarSection}>
        <Text style={styles.sectionTitle}>ẢNH ĐẠI DIỆN</Text>
        <View style={styles.avatarContainer}>
            <TouchableOpacity
                style={styles.avatarWrapper}
                onPress={onPress}
                disabled={loading}
            >
                {avatar ? (
                    <Image
                        source={{ uri: avatar }}
                        style={styles.avatarImage}
                    />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        <Ionicons name="person" size={40} color="#8E8E93" />
                    </View>
                )}

                <View style={styles.editIcon}>
                    <Ionicons name="camera" size={16} color="#FFFFFF" />
                </View>

                {loading && (
                    <View style={styles.uploadingOverlay}>
                        <ActivityIndicator color="#FFFFFF" />
                    </View>
                )}
            </TouchableOpacity>

            <Text style={styles.avatarText}>
                {avatarChanged ? 'Ảnh đã chọn (chưa lưu)' : 'Chạm để thay đổi ảnh'}
            </Text>
            {avatarChanged && (
                <Text style={styles.avatarHint}>
                    Ảnh sẽ được lưu khi bạn nhấn "Cập nhật thông tin"
                </Text>
            )}
        </View>
    </View>
);

const styles = StyleSheet.create({
    avatarSection: {
        alignItems: 'center',
        marginBottom: 24,
        paddingVertical: 16,
    },
    avatarContainer: {
        alignItems: 'center',
    },
    avatarWrapper: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#F2F2F7',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 60,
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#E5E5EA',
    },
    editIcon: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: '#007AFF',
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    uploadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 60,
    },
    avatarText: {
        fontSize: 14,
        color: '#8E8E93',
        textAlign: 'center',
    },
    avatarHint: {
        fontSize: 12,
        color: '#FF9500',
        textAlign: 'center',
        marginTop: 4,
        fontStyle: 'italic',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#007AFF',
        marginBottom: 16,
        textTransform: 'uppercase',
    },
});