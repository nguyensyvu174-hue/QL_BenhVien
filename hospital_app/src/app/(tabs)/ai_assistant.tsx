import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "@/utils/axios.customize";

interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
}

const AIAssistantScreen = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "1",
            text: "Xin chào! Tôi là trợ lý AI của phòng khám. Tôi có thể giúp gì cho bạn? Ví dụ: Tôi có thể giúp bạn tìm khoa phù hợp dựa trên triệu chứng, đặt lịch hẹn, hoặc giải đáp thắc mắc về dịch vụ.",
            isUser: false,
            timestamp: new Date(),
        },
    ]);
    const [inputText, setInputText] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    // Cuộn xuống tin nhắn mới nhất
    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputText.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: inputText.trim(),
            isUser: true,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInputText("");
        setIsLoading(true);

        try {
            // Gọi API AI backend
            const response = await sendMessageToAI(inputText.trim());

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: response.message,
                isUser: false,
                timestamp: new Date(),
            };
            //có
            setMessages((prev) => [...prev, aiMessage]);
        } catch (error) {
            console.error("Lỗi khi gửi tin nhắn:", error);

            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: "Xin lỗi, tôi gặp sự cố kỹ thuật. Vui lòng thử lại sau hoặc liên hệ với phòng khám trực tiếp.",
                isUser: false,
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const sendMessageToAI = async (message: string) => {
        try {
            // Gọi API backend để xử lý tin nhắn AI
            const response = await axios.post("/api/ai/chat", {
                message: message,
                // timestamp: new Date().toISOString(),
            });
            //đau bụng

            return response;
        } catch (error) {
            console.error("Lỗi API AI:", error);
            throw error;
        }
    };

    const handleQuickAction = (action: string) => {
        let quickMessage = "";

        switch (action) {
            case "symptoms":
                quickMessage = "Tôi đang có các triệu chứng sau, bạn có thể giúp tôi tìm khoa phù hợp không?";
                break;
            case "appointment":
                quickMessage = "Tôi muốn đặt lịch hẹn với bác sĩ";
                break;
            case "departments":
                quickMessage = "Cho tôi xem danh sách các khoa trong phòng khám";
                break;
            case "emergency":
                quickMessage = "Tôi cần hỗ trợ khẩn cấp";
                break;
            default:
                quickMessage = action;
        }

        setInputText(quickMessage);
    };

    const renderMessage = ({ item }: { item: Message }) => (
        <View
            style={[
                styles.messageContainer,
                item.isUser ? styles.userMessage : styles.aiMessage,
            ]}
        >
            <View
                style={[
                    styles.messageBubble,
                    item.isUser ? styles.userBubble : styles.aiBubble,
                ]}
            >
                <Text style={item.isUser ? styles.userText : styles.aiText}>
                    {item.text}
                </Text>
                <Text style={styles.timestamp}>
                    {item.timestamp.toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                    })}
                </Text>
            </View>
        </View>
    );

    const quickActions = [
        { id: "1", title: "🔍 Tìm khoa theo triệu chứng", action: "symptoms" },
        { id: "2", title: "📅 Đặt lịch hẹn", action: "appointment" },
        { id: "3", title: "🏥 Danh sách khoa", action: "departments" },
        { id: "4", title: "🚨 Hỗ trợ khẩn cấp", action: "emergency" },
    ];

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            {/* Header */}
            <View style={styles.header}>
                <Ionicons name="medical" size={24} color="#007AFF" />
                <Text style={styles.headerTitle}>Trợ lý AI</Text>
                <View style={styles.statusIndicator}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>Online</Text>
                </View>
            </View>

            {/* Quick Actions */}
            <FlatList
                horizontal
                data={quickActions}
                keyExtractor={(item) => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickActionsContainer}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.quickActionButton}
                        onPress={() => handleQuickAction(item.action)}
                    >
                        <Text style={styles.quickActionText}>{item.title}</Text>
                    </TouchableOpacity>
                )}
            />

            {/* Chat Messages */}
            <View style={styles.chatContainer}>
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={renderMessage}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.messagesList}
                />
            </View>

            {/* Input Area */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.textInput}
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="Nhập câu hỏi của bạn..."
                    multiline
                    maxLength={500}
                />
                <TouchableOpacity
                    style={[
                        styles.sendButton,
                        (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
                    ]}
                    onPress={handleSendMessage}
                    disabled={!inputText.trim() || isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                        <Ionicons name="send" size={20} color="#FFFFFF" />
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8F9FA",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        backgroundColor: "#FFFFFF",
        borderBottomWidth: 1,
        borderBottomColor: "#E5E5E5",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "600",
        marginLeft: 8,
        flex: 1,
    },
    statusIndicator: {
        flexDirection: "row",
        alignItems: "center",
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#4CAF50",
        marginRight: 4,
    },
    statusText: {
        fontSize: 12,
        color: "#666",
    },
    quickActionsContainer: {
        padding: 12,
    },
    quickActionButton: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: "#E5E5E5",
    },
    quickActionText: {
        fontSize: 12,
        color: "#007AFF",
    },
    chatContainer: {
        flex: 1,
    },
    messagesList: {
        padding: 16,
    },
    messageContainer: {
        marginBottom: 16,
    },
    userMessage: {
        alignItems: "flex-end",
    },
    aiMessage: {
        alignItems: "flex-start",
    },
    messageBubble: {
        maxWidth: "80%",
        padding: 12,
        borderRadius: 16,
    },
    userBubble: {
        backgroundColor: "#007AFF",
    },
    aiBubble: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E5E5",
    },
    userText: {
        color: "#FFFFFF",
        fontSize: 14,
    },
    aiText: {
        color: "#333333",
        fontSize: 14,
    },
    timestamp: {
        fontSize: 10,
        color: "#999",
        marginTop: 4,
        alignSelf: "flex-end",
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "flex-end",
        padding: 16,
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#E5E5E5",
    },
    textInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#E5E5E5",
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 8,
        maxHeight: 100,
        marginRight: 8,
        backgroundColor: "#F8F9FA",
    },
    sendButton: {
        backgroundColor: "#007AFF",
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    sendButtonDisabled: {
        backgroundColor: "#CCCCCC",
    },
});

export default AIAssistantScreen;