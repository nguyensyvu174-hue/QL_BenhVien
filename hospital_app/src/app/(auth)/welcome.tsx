import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Dimensions,
    StatusBar,
    Animated,
    Easing
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Svg, Path, Circle } from 'react-native-svg';
import { router } from 'expo-router';

const { width, height } = Dimensions.get('window');
// if (true) {
//   router.navigate('/(auth)/info')
// }
const RootPage = () => {

    const fadeAnim = React.useRef(new Animated.Value(0)).current;
    const slideAnim = React.useRef(new Animated.Value(50)).current;
    const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

    React.useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 800,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 1000,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            })
        ]).start();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            {/* Background Gradient */}
            <LinearGradient
                colors={['#4c669f', '#3b5998', '#192f6a']}
                style={styles.background}
            />

            {/* Medical-themed SVG Background */}
            <Svg
                height={height}
                width={width}
                style={styles.svgBackground}
            >
                <Path
                    d="M0,100 C150,200 350,0 500,100 L500,00 L0,0 Z"
                    fill="rgba(255,255,255,0.1)"
                />
                <Circle cx={width - 100} cy={100} r="80" fill="rgba(255,255,255,0.05)" />
                <Circle cx={50} cy={height - 150} r="60" fill="rgba(255,255,255,0.05)" />
            </Svg>

            <View style={styles.content}>
                {/* Logo và Icon y tế */}
                <Animated.View
                    style={[
                        styles.logoContainer,
                        {
                            opacity: fadeAnim,
                            transform: [
                                { translateY: slideAnim },
                                { scale: scaleAnim }
                            ]
                        }
                    ]}
                >
                    <View style={styles.logoCircle}>
                        <Image
                            source={require('../../assets/images/icon.png')} // Thay bằng icon của bạn
                            style={styles.logo}
                        />
                    </View>
                    <View style={styles.medicalIcons}>
                        <View style={[styles.iconCircle, styles.iconCircle1]}>
                            <Text style={styles.iconText}>🏥</Text>
                        </View>
                        <View style={[styles.iconCircle, styles.iconCircle2]}>
                            <Text style={styles.iconText}>💊</Text>
                        </View>
                        <View style={[styles.iconCircle, styles.iconCircle3]}>
                            <Text style={styles.iconText}>❤️</Text>
                        </View>
                    </View>
                </Animated.View>

                {/* Tiêu đề */}
                <Animated.View
                    style={[
                        styles.textContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <Text style={styles.title}>MEDICARE</Text>
                    <Text style={styles.subtitle}>Ứng dụng đặt lịch khám bệnh</Text>
                    <Text style={styles.description}>
                        Đặt lịch khám dễ dàng, quản lý hồ sơ tiện lợi,
                        chăm sóc sức khỏe toàn diện
                    </Text>
                </Animated.View>

                {/* Các nút hành động */}
                <Animated.View
                    style={[
                        styles.buttonContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }]
                        }
                    ]}
                >
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => router.navigate('/(auth)/authUser')}
                    >
                        <LinearGradient
                            colors={['#4c669f', '#3b5998', '#192f6a']}
                            style={styles.buttonGradient}
                        >
                            <Text style={styles.primaryButtonText}>Bắt đầu ngay</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => router.navigate('/(auth)/authUser')}
                    >
                        <Text style={styles.secondaryButtonText}>Đăng ký tài khoản</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.tertiaryButton}
                    //onPress={() => navigation.navigate('Guest')}
                    >
                        <Text style={styles.tertiaryButtonText}>
                            Tiếp tục không đăng nhập
                        </Text>
                    </TouchableOpacity>
                </Animated.View>

                {/* Features */}
                <Animated.View
                    style={[
                        styles.featuresContainer,
                        {
                            opacity: fadeAnim,
                        }
                    ]}
                >
                    <View style={styles.featureItem}>
                        <Text style={styles.featureIcon}>📅</Text>
                        <Text style={styles.featureText}>Đặt lịch nhanh chóng</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <Text style={styles.featureIcon}>👨‍⚕️</Text>
                        <Text style={styles.featureText}>Bác sĩ chuyên khoa</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <Text style={styles.featureIcon}>📱</Text>
                        <Text style={styles.featureText}>Tiện lợi mọi lúc</Text>
                    </View>
                </Animated.View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    background: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: height,
    },
    svgBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
    },
    content: {
        flex: 1,
        paddingHorizontal: 30,
        paddingTop: height * 0.1,
        paddingBottom: 40,
        justifyContent: 'space-between',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    logoCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    logo: {
        width: 60,
        height: 60,
    },
    medicalIcons: {
        flexDirection: 'row',
        marginTop: 20,
        justifyContent: 'center',
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 5,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
    },
    iconCircle1: {
        transform: [{ translateY: -10 }],
    },
    iconCircle2: {
        transform: [{ translateY: 0 }],
    },
    iconCircle3: {
        transform: [{ translateY: -10 }],
    },
    iconText: {
        fontSize: 16,
    },
    textContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 10,
        textAlign: 'center',
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 5,
    },
    subtitle: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.9)',
        marginBottom: 15,
        textAlign: 'center',
    },
    description: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        textAlign: 'center',
        lineHeight: 20,
        paddingHorizontal: 20,
    },
    buttonContainer: {
        width: '100%',
    },
    primaryButton: {
        borderRadius: 25,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    buttonGradient: {
        paddingVertical: 15,
        borderRadius: 25,
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    secondaryButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        paddingVertical: 15,
        borderRadius: 25,
        alignItems: 'center',
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 3,
    },
    secondaryButtonText: {
        color: '#3b5998',
        fontSize: 16,
        fontWeight: '600',
    },
    tertiaryButton: {
        paddingVertical: 15,
        alignItems: 'center',
    },
    tertiaryButtonText: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
    },
    featuresContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    featureItem: {
        alignItems: 'center',
        flex: 1,
    },
    featureIcon: {
        fontSize: 20,
        marginBottom: 5,
    },
    featureText: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 12,
        textAlign: 'center',
    },
});

export default RootPage;