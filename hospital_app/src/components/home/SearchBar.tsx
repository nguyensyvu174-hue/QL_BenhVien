import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Text, Pressable } from 'react-native';
import { EvilIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';



export const SearchBar = () => {
    return (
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
            }}>Hãy nhập triệu chứng hoặc tên khoa...</Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        marginBottom: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    searchInput: {
        flex: 1,
        marginLeft: 12,
        fontSize: 16,
        color: '#333',
        padding: 0,
    },
});