// routes/payments.js - Hoàn chỉnh với tất cả API endpoints
const express = require('express');
const router = express.Router();
const { Payment, Appointment, Patient, Doctor, Department } = require('../models');
const momoOfficial = require('../services/momoOfficial');
const axios = require('axios');


router.post('/:id/momo', async (req, res) => {
    try {
        const paymentId = req.params.id;
        console.log('=== INITIATE MOMO PAYMENT ===');

        const payment = await Payment.findByPk(paymentId);
        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        // 🔥 TẠO ORDER_ID ĐƠN GIẢN
        const orderId = `MED${paymentId}${Date.now()}`;
        const orderInfo = `Thanh toan lich hen ${paymentId}`;

        // 🔥 QUAN TRỌNG: Dùng public URL cho callback
        const baseUrl = process.env.BASE_URL || 'https://yourdomain.com';
        const redirectUrl = `${baseUrl}/api/payments/momo/callback`;
        const ipnUrl = `${baseUrl}/api/payments/webhook/momo`;



        const result = await momoOfficial.createPayment(
            orderId,
            payment.amount,
            orderInfo,
            redirectUrl, // 🔥 Truyền callback URL
            ipnUrl
        );

        if (result.success) {
            await payment.update({
                paymentMethod: 'momo',
                gatewayOrderId: orderId,
                gatewayRequestId: result.requestId,
                gatewayResponse: JSON.stringify(result.data),
                status: 'processing' // 🔥 Chuyển sang processing
            });

            res.json({
                success: true,
                paymentMethod: 'momo',
                payUrl: result.data.payUrl,
                qrCodeUrl: result.data.qrCodeUrl,
                deeplink: result.data.deeplink,
                orderId: orderId,
                requestId: result.requestId,
                amount: payment.amount,
                message: 'Khởi tạo thanh toán MoMo thành công'
            });
        } else {
            await payment.update({
                status: 'failed',
                failureReason: `MoMo error: ${result.code}`
            });

            res.status(400).json({
                success: false,
                message: 'Khởi tạo thanh toán MoMo thất bại',
                error: result.error,
                code: result.code
            });
        }

    } catch (error) {
        console.error('MoMo payment initiation error:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi hệ thống khi khởi tạo thanh toán',
            error: error.message
        });
    }
});

// 🔥 SỬA CALLBACK HANDLER - QUAN TRỌNG
router.get('/momo/callback', async (req, res) => {
    try {
        console.log('🔔 MOMO CALLBACK RECEIVED:', req.query);

        const { orderId, resultCode, message, transId, amount } = req.query;

        if (!orderId) {
            return res.redirect(`${process.env.FRONTEND_URL}/payment/error?reason=missing_order`);
        }

        // Tìm payment
        const payment = await Payment.findOne({
            where: { gatewayOrderId: orderId }
        });

        if (!payment) {
            console.error('Payment not found for order:', orderId);
            return res.redirect(`${process.env.FRONTEND_URL}/payment/error?reason=payment_not_found`);
        }

        // Xác thực chữ ký
        const isValidSignature = momoOfficial.verifyCallback(req.query);
        if (!isValidSignature) {
            console.error('Invalid signature for order:', orderId);
            await payment.update({
                status: 'failed',
                failureReason: 'Invalid signature'
            });
            return res.redirect(`${process.env.FRONTEND_URL}/payment/error?reason=invalid_signature`);
        }

        // Xử lý kết quả
        if (resultCode === '0') {
            // THÀNH CÔNG
            await payment.update({
                status: 'completed',
                transactionId: transId,
                paidAt: new Date(),
                gatewayResponse: JSON.stringify(req.query)
            });

            // Tạo appointment
            const appointment = await Appointment.create({
                patientId: payment.patientId,
                doctorId: payment.doctorId,
                departmentId: payment.departmentId,
                appointmentDate: payment.appointmentDate,
                appointmentTime: payment.appointmentTime,
                reason: payment.reason,
                notes: payment.notes,
                status: 'confirmed',
                paymentStatus: 'paid',
                amount: payment.amount
            });

            await payment.update({ appointmentId: appointment.id });

            return res.redirect(`${process.env.FRONTEND_URL}/payment/success?orderId=${orderId}`);
        } else {
            // THẤT BẠI
            await payment.update({
                status: 'failed',
                failureReason: message || 'Payment failed',
                gatewayResponse: JSON.stringify(req.query)
            });

            return res.redirect(`${process.env.FRONTEND_URL}/payment/error?reason=${encodeURIComponent(message)}`);
        }

    } catch (error) {
        console.error('Callback error:', error);
        res.redirect(`${process.env.FRONTEND_URL}/payment/error?reason=server_error`);
    }
});

// Webhook từ MoMo (IPN)
router.post('/webhook/momo', async (req, res) => {
    try {
        const data = req.body;
        console.log('MoMo Webhook:', data);

        // Xác thực chữ ký
        const isValid = momoService.verifyCallback(data);
        if (!isValid) {
            return res.status(400).json({ error: 'Invalid signature' });
        }

        // Tìm payment
        const payment = await Payment.findOne({
            where: { gatewayOrderId: data.orderId }
        });

        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        if (data.resultCode === '0' && payment.status === 'pending') {
            // Xác nhận thanh toán
            await paymentsAPI.confirm(payment.id, {
                transactionId: data.transId,
                paidAt: new Date(data.responseTime).toISOString()
            });
        }

        res.json({ success: true });

    } catch (error) {
        console.error('MoMo webhook error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
});
// 1. Tạo yêu cầu thanh toán (KHÔNG tạo lịch hẹn ngay)
// routes/payments.js - Thêm endpoint mới
router.put('/:id/method', async (req, res) => {
    try {
        const paymentId = req.params.id;
        const { paymentMethod } = req.body;

        const payment = await Payment.findByPk(paymentId);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy yêu cầu thanh toán'
            });
        }

        if (payment.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Không thể thay đổi phương thức thanh toán'
            });
        }

        await payment.update({
            paymentMethod
        });

        res.json({
            success: true,
            message: 'Đã cập nhật phương thức thanh toán',
            payment: {
                id: payment.id,
                paymentMethod: payment.paymentMethod,
                status: payment.status
            }
        });
    } catch (error) {
        console.error('Error updating payment method:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật phương thức thanh toán',
            error: error.message
        });
    }
});
router.post('/initiate', async (req, res) => {
    try {
        const { patientId, doctorId, departmentId, appointmentDate, appointmentTime, reason, notes, amount, paymentMethod } = req.body;

        // Validate dữ liệu đầu vào
        if (!patientId || !doctorId || !appointmentDate || !appointmentTime) {
            return res.status(400).json({
                success: false,
                message: 'Thiếu thông tin bắt buộc: patientId, doctorId, appointmentDate, appointmentTime'
            });
        }

        // Kiểm tra timeslot còn trống không
        const existingAppointment = await Appointment.findOne({
            where: {
                doctorId,
                appointmentDate,
                appointmentTime,
                status: ['scheduled', 'confirmed']
            }
        });

        if (existingAppointment) {
            return res.status(400).json({
                success: false,
                message: 'Khung giờ này đã được đặt. Vui lòng chọn giờ khác.'
            });
        }

        // Tạo payment session (chưa có appointment)
        const payment = await Payment.create({
            patientId,
            doctorId,
            departmentId,
            appointmentDate,
            appointmentTime,
            reason,
            notes,
            amount: amount || 200000,
            paymentMethod: paymentMethod || 'pending',
            status: 'pending',
            type: 'appointment_booking'
        });

        res.json({
            success: true,
            payment: {
                id: payment.id,
                amount: payment.amount,
                paymentMethod: payment.paymentMethod,
                status: payment.status,
                createdAt: payment.createdAt
            },
            appointmentInfo: {
                patientId,
                doctorId,
                departmentId,
                appointmentDate,
                appointmentTime,
                reason,
                notes
            },
            message: 'Yêu cầu thanh toán đã được tạo. Vui lòng hoàn tất thanh toán để xác nhận lịch hẹn.'
        });
    } catch (error) {
        console.error('Error initiating payment:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi tạo yêu cầu thanh toán',
            error: error.message
        });
    }
});

// 2. Xác nhận thanh toán và tạo lịch hẹn
// routes/payments.js - Sửa API confirm
router.post('/:id/confirm', async (req, res) => {
    try {
        const paymentId = req.params.id;
        const { transactionId, paidAt } = req.body;



        // Tìm payment theo ID
        const payment = await Payment.findByPk(paymentId);
        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy yêu cầu thanh toán'
            });
        }

        // Kiểm tra trạng thái payment
        if (payment.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Yêu cầu thanh toán đã được xử lý: ${payment.status}`
            });
        }

        // Kiểm tra lại timeslot trước khi tạo appointment
        const existingAppointment = await Appointment.findOne({
            where: {
                doctorId: payment.doctorId,
                appointmentDate: payment.appointmentDate,
                appointmentTime: payment.appointmentTime,
                status: ['scheduled', 'confirmed']
            }
        });

        if (existingAppointment) {
            await payment.update({
                status: 'failed',
                failureReason: 'Timeslot không còn trống'
            });

            return res.status(400).json({
                success: false,
                message: 'Khung giờ này đã được đặt. Vui lòng chọn giờ khác.'
            });
        }

        // TẠO LỊCH HẸN SAU KHI THANH TOÁN THÀNH CÔNG
        const appointment = await Appointment.create({
            patientId: payment.patientId,
            doctorId: payment.doctorId,
            departmentId: payment.departmentId,
            appointmentDate: payment.appointmentDate,
            appointmentTime: payment.appointmentTime,
            reason: payment.reason,
            notes: payment.notes,
            status: 'confirmed',
            paymentStatus: 'paid',
            amount: payment.amount
        });

        // Cập nhật payment với appointmentId và trạng thái thành công
        await payment.update({
            status: 'completed',
            appointmentId: appointment.id,
            transactionId: transactionId || `TX${Date.now()}_${paymentId}`,
            paidAt: new Date(paidAt || Date.now())
        });

        // Lấy thông tin đầy đủ
        const completedPayment = await Payment.findByPk(paymentId, {
            include: [
                {
                    model: Appointment,

                    include: [
                        { model: Patient },
                        { model: Doctor },
                        { model: Department }
                    ]
                }
            ]
        });


        res.json({
            success: true,
            payment: completedPayment,
            appointment: {
                id: appointment.id,
                status: appointment.status,
                paymentStatus: appointment.paymentStatus
            },
            message: 'Thanh toán thành công! Lịch hẹn đã được tạo và xác nhận.'
        });
    } catch (error) {
        console.error('Error confirming payment:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi xác nhận thanh toán',
            error: error.message
        });
    }
});

// 3. Hủy thanh toán
router.post('/:id/cancel', async (req, res) => {
    try {
        const paymentId = req.params.id;

        const payment = await Payment.findByPk(paymentId);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy yêu cầu thanh toán'
            });
        }

        if (payment.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Không thể hủy yêu cầu thanh toán đã xử lý'
            });
        }

        await payment.update({
            status: 'cancelled',
            cancelledAt: new Date()
        });

        res.json({
            success: true,
            message: 'Đã hủy yêu cầu thanh toán'
        });
    } catch (error) {
        console.error('Error cancelling payment:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi hủy thanh toán',
            error: error.message
        });
    }
});

// 4. Cập nhật phương thức thanh toán
router.put('/:id/method', async (req, res) => {
    try {
        const paymentId = req.params.id;
        const { paymentMethod } = req.body;

        const payment = await Payment.findByPk(paymentId);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy yêu cầu thanh toán'
            });
        }

        if (payment.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Không thể thay đổi phương thức thanh toán'
            });
        }

        await payment.update({
            paymentMethod
        });

        res.json({
            success: true,
            message: 'Đã cập nhật phương thức thanh toán'
        });
    } catch (error) {
        console.error('Error updating payment method:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi cập nhật phương thức thanh toán',
            error: error.message
        });
    }
});

// 5. Kiểm tra trạng thái thanh toán
router.get('/:id/status', async (req, res) => {
    try {
        const payment = await Payment.findByPk(req.params.id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy yêu cầu thanh toán'
            });
        }

        res.json({
            success: true,
            status: payment.status,
            payment: {
                id: payment.id,
                status: payment.status,
                amount: payment.amount,
                paymentMethod: payment.paymentMethod
            }
        });
    } catch (error) {
        console.error('Error checking payment status:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi kiểm tra trạng thái thanh toán',
            error: error.message
        });
    }
});

// 6. Webhook nhận kết quả từ ngân hàng
router.post('/webhook/:gateway', async (req, res) => {
    try {
        const gateway = req.params.gateway; // vnpay, momo, zalopay
        const webhookData = req.body;

        console.log(`Webhook received from ${gateway}:`, webhookData);

        // Xác thực webhook (trong thực tế cần verify signature)

        const { paymentId, transactionId, amount, status } = webhookData;

        const payment = await Payment.findByPk(paymentId);
        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        if (status === 'success') {
            // Gọi API confirm thanh toán
            await payment.update({
                status: 'completed',
                transactionId,
                paidAt: new Date()
            });

            // Tạo appointment
            const appointment = await Appointment.create({
                patientId: payment.patientId,
                doctorId: payment.doctorId,
                departmentId: payment.departmentId,
                appointmentDate: payment.appointmentDate,
                appointmentTime: payment.appointmentTime,
                reason: payment.reason,
                notes: payment.notes,
                status: 'confirmed',
                paymentStatus: 'paid',
                amount: payment.amount
            });

            await payment.update({ appointmentId: appointment.id });
        } else {
            await payment.update({
                status: 'failed',
                failureReason: webhookData.message || 'Thanh toán thất bại'
            });
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
});

// Các API cũ (giữ cho tương thích)
router.get('/:id', async (req, res) => {
    try {
        const payment = await Payment.findByPk(req.params.id, {
            include: [
                {
                    model: Appointment,
                    include: [Patient, Doctor, Department]
                }
            ]
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy phiếu thanh toán'
            });
        }

        res.json({
            success: true,
            payment
        });
    } catch (error) {
        console.error('Error getting payment:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy thông tin thanh toán'
        });
    }
});

router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 10, status, patientId } = req.query;
        const offset = (page - 1) * limit;

        const where = {};
        if (status) where.status = status;
        if (patientId) where.patientId = patientId;

        const payments = await Payment.findAndCountAll({
            where,
            include: [
                {
                    model: Appointment,
                    include: [Patient, Doctor, Department]
                }
            ],
            order: [['createdAt', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset)
        });

        res.json({
            success: true,
            payments: payments.rows,
            total: payments.count,
            page: parseInt(page),
            totalPages: Math.ceil(payments.count / limit)
        });
    } catch (error) {
        console.error('Error getting payments:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi khi lấy danh sách thanh toán'
        });
    }
});

module.exports = router;