import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context"
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { APP_COLOR } from "@/utils/constant";
import { TextInput } from "react-native-gesture-handler";
import { router } from "expo-router";
import { useState } from "react";
import debounce from "debounce";
import { searchSymptomsAPI } from "@/utils/api";

// Dữ liệu triệu chứng phổ biến với icons
const commonSymptoms = [
    { key: 1, name: "Đau đầu", icon: "sick" },
    { key: 2, name: "Sốt", icon: "device-thermostat" },
    { key: 3, name: "Ho", icon: "air" },
    { key: 4, name: "Đau bụng", icon: "coronavirus" },
    { key: 5, name: "Buồn nôn", icon: "sick" },
    { key: 6, name: "Chóng mặt", icon: "autorenew" },
    { key: 7, name: "Khó thở", icon: "air" },
    { key: 8, name: "Đau họng", icon: "healing" },
    { key: 9, name: "Mệt mỏi", icon: "mood-bad" },
    { key: 10, name: "Đau ngực", icon: "favorite" },
    { key: 11, name: "Dị ứng", icon: "coronavirus" },
    { key: 12, name: "Mất ngủ", icon: "bedtime" },
]

const SymptomSearchPage = () => {
    const [departments, setDepartments] = useState<IDepartment[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [isSearching, setIsSearching] = useState<boolean>(false);

    const handleSearch = debounce(async (text: string) => {
        setSearchTerm(text);
        if (!text.trim()) {
            setDepartments([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);
        try {
            const res = await searchSymptomsAPI(text);

            if (res.data) {
                setDepartments(res.data || []);
            }
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setIsSearching(false);
        }
    }, 300)

    const CommonSymptoms = () => {
        return (
            <View style={{
                backgroundColor: "white",
                padding: 16,
                gap: 12
            }}>
                <Text style={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#333"
                }}>
                    Triệu chứng phổ biến
                </Text>
                <FlatList
                    data={commonSymptoms}
                    numColumns={2}
                    scrollEnabled={false}
                    renderItem={({ item, index }) => {
                        return (
                            <Pressable
                                onPress={() => handleSearch(item.name)}
                                style={{
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    padding: 16,
                                    flex: 1,
                                    borderColor: "#f0f0f0",
                                    borderTopWidth: (index === 0 || index === 1) ? 1 : 0,
                                    borderBottomWidth: 1,
                                    borderLeftWidth: 1,
                                    borderRightWidth: index % 2 === 1 ? 1 : 0,
                                    backgroundColor: "#fafafa",
                                    minHeight: 70
                                }}>
                                <Text style={{
                                    fontSize: 14,
                                    flex: 1,
                                    marginRight: 8
                                }}>
                                    {item.name}
                                </Text>
                                <MaterialIcons
                                    name={item.icon as any}
                                    size={24}
                                    color={APP_COLOR.GREEN}
                                />
                            </Pressable>
                        )
                    }}
                />
            </View>
        )
    }

    const SearchResults = () => {
        if (isSearching) {
            return (
                <View style={{
                    backgroundColor: "white",
                    padding: 16,
                    alignItems: "center"
                }}>
                    <Text>Đang tìm kiếm khoa phù hợp...</Text>
                </View>
            )
        }

        if (departments.length === 0 && searchTerm.trim()) {
            return (
                <View style={{
                    backgroundColor: "white",
                    padding: 16,
                    alignItems: "center",
                    flex: 1
                }}>
                    <MaterialIcons
                        name="search-off"
                        size={48}
                        color="#ccc"
                        style={{ marginBottom: 16 }}
                    />
                    <Text style={{
                        textAlign: "center",
                        color: "#666",
                        fontSize: 16
                    }}>
                        Không tìm thấy khoa phù hợp với triệu chứng "{searchTerm}"
                    </Text>
                    <Text style={{
                        textAlign: "center",
                        color: "#999",
                        fontSize: 14,
                        marginTop: 8
                    }}>
                        Hãy thử tìm kiếm với từ khóa khác hoặc chọn triệu chứng phổ biến bên dưới
                    </Text>
                </View>
            )
        }

        return (
            <View style={{ backgroundColor: "white", flex: 1 }}>
                <View style={{
                    padding: 16,
                    borderBottomColor: "#f0f0f0",
                    borderBottomWidth: 1,
                    backgroundColor: "#fafafa"
                }}>
                    <Text style={{
                        fontSize: 14,
                        color: "#666"
                    }}>
                        Tìm thấy {departments.length} khoa phù hợp
                    </Text>
                </View>

                <FlatList
                    data={departments}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <Pressable
                            onPress={() => router.navigate({
                                pathname: '/(booking)/doctor',
                                params: { departmentId: item.id }
                            })}
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                padding: 16,
                                gap: 12,
                                borderBottomColor: "#f0f0f0",
                                borderBottomWidth: 1
                            }}>
                            <View style={{
                                width: 50,
                                height: 50,
                                borderRadius: 8,
                                backgroundColor: APP_COLOR.GREEN + "20",
                                justifyContent: "center",
                                alignItems: "center"
                            }}>
                                <MaterialIcons
                                    name="medical-services"
                                    size={24}
                                    color={APP_COLOR.GREEN}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={{
                                    fontSize: 16,
                                    fontWeight: "500",
                                    marginBottom: 4
                                }}>
                                    {item.name}
                                </Text>
                                {item.matchType === 'symptom' && (
                                    <Text style={{
                                        fontSize: 12,
                                        color: APP_COLOR.GREEN,
                                        marginBottom: 2
                                    }}>
                                        Khớp với: {item.matchedSymptom}
                                    </Text>
                                )}
                                {item.description && (
                                    <Text style={{
                                        fontSize: 12,
                                        color: "#666"
                                    }} numberOfLines={2}>
                                        {item.description}
                                    </Text>
                                )}
                            </View>
                            <MaterialIcons
                                name="chevron-right"
                                size={20}
                                color="#ccc"
                            />
                        </Pressable>
                    )}
                />
            </View>
        )
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
            {/* Header với thanh tìm kiếm */}
            <View style={{
                flexDirection: "row",
                gap: 8,
                alignItems: "center",
                padding: 12,
                borderBottomColor: "#f0f0f0",
                borderBottomWidth: 1
            }}>
                <MaterialIcons
                    onPress={() => router.back()}
                    name="arrow-back"
                    size={24}
                    color={APP_COLOR.GREEN}
                />
                <View style={{
                    flex: 1,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 8,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingHorizontal: 12
                }}>
                    <MaterialIcons
                        name="search"
                        size={20}
                        color="#999"
                    />
                    <TextInput
                        placeholder="Nhập triệu chứng của bạn..."
                        onChangeText={(text: string) => handleSearch(text)}
                        autoFocus
                        style={{
                            flex: 1,
                            paddingVertical: Platform.OS === "android" ? 8 : 12,
                            paddingHorizontal: 8,
                            fontSize: 16
                        }}
                    />
                    {searchTerm.length > 0 && (
                        <MaterialIcons
                            name="clear"
                            size={20}
                            color="#999"
                            onPress={() => {
                                setSearchTerm("");
                                setDepartments([]);
                            }}
                        />
                    )}
                </View>
            </View>

            {/* Nội dung */}
            <View style={{ flex: 1, backgroundColor: "#fafafa" }}>
                {searchTerm.length === 0 ?
                    <CommonSymptoms />
                    :
                    <SearchResults />
                }
            </View>
        </SafeAreaView>
    )
}

export default SymptomSearchPage;