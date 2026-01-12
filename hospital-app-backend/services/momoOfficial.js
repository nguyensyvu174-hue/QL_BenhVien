// services/momoOfficial.js - FIX LỖI 1005
const crypto = require("crypto");
const axios = require("axios");

class MomoOfficial {
    constructor() {
        this.partnerCode = process.env.MOMO_PARTNER_CODE || "MOMO";
        this.accessKey = process.env.MOMO_ACCESS_KEY || "F8BBA842ECF85";
        this.secretKey = process.env.MOMO_SECRET_KEY || "K951B6PE1waDMi640xX08PD3vg6EkVlz";

        // 🔥 SỬA: Dùng production endpoint nếu có, nếu không dùng test
        this.endpoint = process.env.MOMO_ENDPOINT || "https://test-payment.momo.vn/v2/gateway/api/create";

        // 🔥 QUAN TRỌNG: Dùng URL public thực tế, không dùng localhost
        this.redirectUrl = process.env.MOMO_REDIRECT_URL || "https://yourdomain.com/api/payments/momo/callback";
        this.ipnUrl = process.env.MOMO_IPN_URL || "https://yourdomain.com/api/payments/webhook/momo";
    }

    formatAmountForMomo(amount) {
        if (typeof amount === 'number') {
            return Math.round(amount);
        }

        if (typeof amount === 'string') {
            const num = parseFloat(amount);
            return Math.round(num);
        }

        if (amount && typeof amount === 'object') {
            return Math.round(parseFloat(amount.toString()));
        }

        return Math.round(Number(amount) || 0);
    }

    createRawSignature(params) {
        const signatureParams = [
            `accessKey=${params.accessKey}`,
            `amount=${params.amount}`,
            `extraData=${params.extraData}`,
            `ipnUrl=${params.ipnUrl}`,
            `orderId=${params.orderId}`,
            `orderInfo=${params.orderInfo}`,
            `partnerCode=${params.partnerCode}`,
            `redirectUrl=${params.redirectUrl}`,
            `requestId=${params.requestId}`,
            `requestType=${params.requestType}`
        ];

        return signatureParams.join('&');
    }

    generateSignature(rawSignature) {
        return crypto.createHmac("sha256", this.secretKey)
            .update(rawSignature)
            .digest("hex");
    }

    async createPayment(orderId, amount, orderInfo, redirectUrl = null, ipnUrl = null) {
        try {
            const finalAmount = this.formatAmountForMomo(amount);

            // 🔥 TẠO REQUEST_ID ĐỘC LẬP VỚI ORDER_ID
            const requestId = `REQ${Date.now()}${Math.random().toString(36).substr(2, 5)}`;

            // 🔥 ƯU TIÊN URL TỪ PARAMETER, NẾU KHÔNG DÙNG MẶC ĐỊNH
            const finalRedirectUrl = redirectUrl || this.redirectUrl;
            const finalIpnUrl = ipnUrl || this.ipnUrl;


            // Tạo raw signature
            const signatureParams = {
                accessKey: this.accessKey,
                amount: finalAmount,
                extraData: '',
                ipnUrl: finalIpnUrl,
                orderId: orderId,
                orderInfo: orderInfo,
                partnerCode: this.partnerCode,
                redirectUrl: finalRedirectUrl,
                requestId: requestId, // 🔥 Dùng requestId độc lập
                requestType: 'captureWallet'
            };

            const rawSignature = this.createRawSignature(signatureParams);


            const signature = this.generateSignature(rawSignature);


            // 🔥 REQUEST BODY ĐẦY ĐỦ THEO MOMO DOC
            const requestBody = {
                partnerCode: this.partnerCode,
                partnerName: "Medical Appointment System",
                storeId: "MedicalStore",
                accessKey: this.accessKey,
                requestId: requestId,
                amount: finalAmount,
                orderId: orderId,
                orderInfo: orderInfo,
                redirectUrl: finalRedirectUrl,
                ipnUrl: finalIpnUrl,
                lang: 'vi',
                autoCapture: true,
                extraData: '',
                requestType: 'captureWallet',
                signature: signature
            };


            const response = await axios.post(this.endpoint, requestBody, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 30000
            });


            if (response.data.resultCode === 0) {
                return {
                    success: true,
                    data: response.data,
                    requestId: requestId,
                    orderId: orderId
                };
            } else {
                throw new Error(`MoMo Error ${response.data.resultCode}: ${response.data.message}`);
            }

        } catch (error) {

            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Response Data:', JSON.stringify(error.response.data, null, 2));

                // 🔥 PHÂN TÍCH LỖI 1005
                if (error.response.data.resultCode === 1005) {
                    console.error('🔍 LỖI 1005 - GIAO DỊCH HẾT HẠN:');
                    console.error('1. ✅ Kiểm tra callback URL có accessible từ internet không?');
                    console.error('2. ✅ Localhost không hoạt động với MoMo - cần public URL');
                    console.error('3. ✅ Thử dùng ngrok để test local development');
                    console.error('4. ✅ Kiểm tra thời gian server có đúng không?');
                }
            } else {
                console.error('Error Message:', error.message);
            }

            return {
                success: false,
                error: error.response?.data || error.message,
                code: error.response?.data?.resultCode || 'UNKNOWN_ERROR'
            };
        }
    }

    verifyCallback(data) {
        try {
            const rawSignature = [
                `accessKey=${data.accessKey}`,
                `amount=${data.amount}`,
                `extraData=${data.extraData || ''}`,
                `message=${data.message || ''}`,
                `orderId=${data.orderId}`,
                `orderInfo=${data.orderInfo}`,
                `orderType=${data.orderType || ''}`,
                `partnerCode=${data.partnerCode}`,
                `payType=${data.payType || ''}`,
                `requestId=${data.requestId}`,
                `responseTime=${data.responseTime}`,
                `resultCode=${data.resultCode}`,
                `transId=${data.transId || ''}`
            ].join('&');

            const expectedSignature = this.generateSignature(rawSignature);
            return data.signature === expectedSignature;
        } catch (error) {
            console.error('Verify callback error:', error);
            return false;
        }
    }
}

module.exports = new MomoOfficial();