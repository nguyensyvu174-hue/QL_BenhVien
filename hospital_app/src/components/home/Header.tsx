import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { processImageUrl } from '@/utils/imageUtils';

interface HeaderProps {
    data: any;
    onAvatarPress: () => void;
}

export const Header: React.FC<HeaderProps> = ({ data, onAvatarPress }) => {
    return (
        <View style={styles.header}>
            <View style={styles.headerUserInfo}>
                <Text style={styles.greeting}>Xin chào!</Text>
                <Text style={styles.userName}>{data?.patient.fullName}</Text>
            </View>
            <TouchableOpacity style={styles.avatarContainer} onPress={onAvatarPress}>

                {data?.userData.avatar ? (
                    <Image
                        source={{ uri: processImageUrl(data?.userData?.avatar || null) || undefined }}
                        style={styles.avatar}
                        resizeMode="cover"

                    />
                ) : (
                    <Ionicons name="person-circle" size={70} color="#E8F5E8" />
                )}

            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
        backgroundColor: '#fff',
    },
    headerUserInfo: {
        flex: 1,
    },
    greeting: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2D6A4F',
    },
    avatarContainer: {
        // marginTop: 10,
        width: 60,
        height: 60,
        borderRadius: 35,
        overflow: 'hidden',

    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 35,
        marginRight: 17,
    },
    // avatarPlaceholder: {
    //     width: '100%',
    //     height: '100%',
    //     borderRadius: 25,
    //     backgroundColor: '#E8F5E8',
    //     justifyContent: 'center',
    //     alignItems: 'center',
    // },
});