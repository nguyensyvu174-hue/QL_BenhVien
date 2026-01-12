// services/momoService.js - Sửa đổi hoàn toàn
const crypto = require('crypto');
const axios = require('axios');

class MomoService {
    constructor() {
        this.partnerCode = 'MOMO';
        this.accessKey = 'F8BBA842ECF85';
        this.secretKey = 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
        this.endpoint = 'https://test-payment.momo.vn/v2/gateway/api/create';
        this.redirectUrl = `http://localhost:3000/api/payments/momo/callback`;
        this.ipnUrl = `http://localhost:3000/api/payments/webhook/momo`;
    }

    // 🔥 SỬA QUAN TRỌNG: Tạo signature ĐÚNG CÁCH
    createSignature(rawSignature) {
        try {
            console.log('🔐 Raw Signature for Hashing:', rawSignature);
            console.log('🔑 Secret Key:', this.secretKey);

            const signature = crypto.createHmac('sha256', this.secretKey)
                .update(rawSignature)
                .digest('hex');

            console.log('✅ Generated Signature:', signature);
            return signature;
        } catch (error) {
            console.error('❌ Signature generation error:', error);
            throw error;
        }
    }

    // 🔥 SỬA: Tạo raw signature ĐÚNG THỨ TỰ và ĐÚNG FORMAT
    async createPaymentRequest(paymentData) {
        try {
            const { paymentId, amount } = paymentData;

            // 1. Đảm bảo amount hợp lệ
            const finalAmount = Math.round(Math.max(10000, amount)); // Tối thiểu 10,000 VND

            // 2. Tạo IDs với format đơn giản
            const requestId = Date.now().toString();
            const orderId = `APP${paymentId}${Date.now()}`;

            // 3. OrderInfo đơn giản, không ký tự đặc biệt
            const orderInfo = `Payment for appointment ${paymentId}`;

            // 4. ExtraData đơn giản
            const extraData = Buffer.from(`paymentId:${paymentId}`).toString('base64');

            // 🔥 QUAN TRỌNG: Tạo raw signature với THỨ TỰ CHÍNH XÁC
            const rawSignature = `accessKey=${this.accessKey}&amount=${finalAmount}&extraData=${extraData}&ipnUrl=${this.ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${this.partnerCode}&redirectUrl=${this.redirectUrl}&requestId=${requestId}&requestType=captureWallet`;

            console.log('📝 RAW SIGNATURE STRING:');
            console.log(rawSignature);
            console.log('---');

            const signature = this.createSignature(rawSignature);

            // 🔥 Request body với ĐÚNG THỨ TỰ fields
            const requestBody = {
                partnerCode: this.partnerCode,
                partnerName: "Test Merchant",
                storeId: "store001",
                requestId: requestId,
                amount: finalAmount,
                orderId: orderId,
                orderInfo: orderInfo,
                redirectUrl: this.redirectUrl,
                ipnUrl: this.ipnUrl,
                lang: "vi",
                autoCapture: true,
                orderGroupId: "",
                extraData: extraData,
                requestType: "captureWallet",
                signature: signature
            };

            console.log('🚀 MoMo Request Body:');
            console.log(JSON.stringify(requestBody, null, 2));
            console.log('---');

            const response = await axios.post(this.endpoint, requestBody, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 30000
            });

            console.log('✅ MoMo Response:');
            console.log(response.data);

            if (response.data.resultCode !== 0) {
                throw new Error(`MoMo error ${response.data.resultCode}: ${response.data.message}`);
            }

            return {
                success: true,
                payUrl: response.data.payUrl,
                deeplink: response.data.deeplink,
                qrCodeUrl: response.data.qrCodeUrl,
                requestId: requestId,
                orderId: orderId
            };

        } catch (error) {
            console.error('❌ MoMo API Error:');
            console.error('Error Message:', error.message);
            console.error('Response Data:', error.response?.data);
            console.error('Status Code:', error.response?.status);

            return {
                success: false,
                error: error.response?.data || { message: error.message }
            };
        }
    }


    // Xác thực callback
    verifyCallback(data) {
        try {
            const rawSignature = `accessKey=${this.accessKey}&amount=${data.amount}&extraData=${data.extraData || ''}&message=${data.message || ''}&orderId=${data.orderId}&orderInfo=${data.orderInfo}&orderType=${data.orderType || 'momo_wallet'}&partnerCode=${this.partnerCode}&payType=${data.payType || ''}&requestId=${data.requestId}&responseTime=${data.responseTime}&resultCode=${data.resultCode}&transId=${data.transId}`;

            const expectedSignature = this.createSignature(rawSignature);
            return data.signature === expectedSignature;
        } catch (error) {
            console.error('Verify signature error:', error);
            return false;
        }
    }
}

module.exports = new MomoService();