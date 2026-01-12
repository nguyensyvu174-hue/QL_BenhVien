import { Platform } from 'react-native';

export const processImageUrl = (imageUrl: string | null): string | null => {
    if (!imageUrl) return null;

    let processedUrl = imageUrl;

    if (!processedUrl.startsWith('http')) {
        processedUrl = `http://${processedUrl}`;
    }

    if (__DEV__) {
        if (Platform.OS === 'android') {
            if (processedUrl.includes('localhost:3000')) {
                processedUrl = processedUrl.replace('localhost:3000', '10.0.2.2:8080');
            }
            if (processedUrl.includes('localhost')) {
                processedUrl = processedUrl.replace('localhost', '10.0.2.2');
            }
        } else {
            if (processedUrl.includes('localhost:3000')) {
                processedUrl = processedUrl.replace('localhost:3000', 'localhost:5000');
            }
        }
    }

    return processedUrl;
};