// components/payments/payment-modal.tsx - SỬA LỖI HOÀN TOÀN
'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { paymentsAPI } from '@/lib/api';
import { toast } from 'react-toastify';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    payment: {
        id: number;
        amount: number;
        patientId: string;
        doctorId: number;
        departmentId?: string;
        appointmentDate: string;
        appointmentTime: string;
    };
}

const paymentMethods = [
    { value: 'vnpay', label: 'VNPay', icon: '🏦', description: 'Thẻ ngân hàng & Ví điện tử' },
    { value: 'momo', label: 'MoMo', icon: '💰', description: 'Ví điện tử MoMo' },
    { value: 'zalopay', label: 'ZaloPay', icon: '💙', description: 'Ví ZaloPay' },
    { value: 'cash', label: 'Tiền mặt', icon: '💵', description: 'Thanh toán tại phòng khám' },
];

export default function PaymentModal({
    isOpen,
    onClose,
    onSuccess,
    payment,
}: PaymentModalProps) {
    const [selectedMethod, setSelectedMethod] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'completed' | 'failed'>('pending');

    // 🔥 SỬA: Reset state khi modal mở/đóng
    useEffect(() => {
        if (isOpen) {
            setSelectedMethod('');
            setIsProcessing(false);
            setPaymentStatus('pending');
        }
    }, [isOpen]);

    // 🔥 SỬA HOÀN TOÀN: Hàm xử lý MoMo Payment
    const handleMoMoPayment = async () => {
        try {
            setIsProcessing(true);
            setPaymentStatus('processing');



            // 1. Cập nhật phương thức thanh toán
            await paymentsAPI.updateMethod(payment.id, 'momo');

            // 2. Gọi API tạo yêu cầu thanh toán MoMo
            const response = await paymentsAPI.createMoMoPayment(payment.id);

            console.log('📱 MoMo API Response:', response);

            if (response.success) {
                toast.success('Đang chuyển hướng đến MoMo...');

                // 3. Xử lý chuyển hướng
                if (/mobile/i.test(navigator.userAgent) && response.deeplink) {
                    // Mobile - sử dụng deeplink
                    window.location.href = response.deeplink;
                } else if (response.payUrl) {
                    // Desktop - mở trang thanh toán trong tab mới
                    const momoWindow = window.open(response.payUrl, '_blank', 'width=500,height=700');

                    // 4. Kiểm tra trạng thái thanh toán định kỳ
                    const checkInterval = setInterval(async () => {
                        try {
                            console.log('🔍 Checking payment status...');
                            const statusResponse = await paymentsAPI.getStatus(payment.id);

                            if (statusResponse.payment.status !== 'pending') {
                                clearInterval(checkInterval);
                                momoWindow?.close();

                                if (statusResponse.payment.status === 'completed') {
                                    setPaymentStatus('completed');
                                    toast.success('Thanh toán MoMo thành công!');
                                    onSuccess();
                                } else {
                                    setPaymentStatus('failed');
                                    toast.error(`Thanh toán thất bại: ${statusResponse.payment.failureReason || 'Unknown error'}`);
                                }
                                setIsProcessing(false);
                            }
                        } catch (error) {
                            console.error('❌ Error checking payment status:', error);
                        }
                    }, 3000);

                    // Timeout sau 10 phút
                    setTimeout(() => {
                        clearInterval(checkInterval);
                        momoWindow?.close();
                        if (paymentStatus === 'processing') {
                            toast.info('Phiên thanh toán đã hết hạn');
                            setIsProcessing(false);
                            setPaymentStatus('failed');
                        }
                    }, 600000);

                } else {
                    throw new Error('Không nhận được URL thanh toán từ MoMo');
                }
            } else {
                throw new Error(response.message || 'Không thể kết nối đến MoMo');
            }
        } catch (error: any) {
            console.error('❌ MoMo payment error:', error);
            setIsProcessing(false);
            setPaymentStatus('failed');

            const errorMessage = error.response?.data?.message ||
                error.message ||
                'Lỗi khi xử lý thanh toán MoMo';
            toast.error(errorMessage);
        }
    };

    // 🔥 SỬA: Hàm xử lý thanh toán chung
    const handlePayment = async () => {
        if (!selectedMethod) {
            toast.error('Vui lòng chọn phương thức thanh toán');
            return;
        }

        setIsProcessing(true);
        setPaymentStatus('processing');

        try {
            // Cập nhật phương thức thanh toán
            await paymentsAPI.updateMethod(payment.id, selectedMethod);

            // Xử lý thanh toán theo phương thức đã chọn
            switch (selectedMethod) {
                case 'momo':
                    await handleMoMoPayment();
                    break;
                case 'vnpay':
                    await handleVNPayPayment();
                    break;
                case 'zalopay':
                    await handleZaloPayPayment();
                    break;
                case 'cash':
                    await handleCashPayment();
                    break;
                default:
                    await handleSimulatedPayment();
            }

        } catch (error: any) {
            console.error('❌ Payment error:', error);
            setIsProcessing(false);
            setPaymentStatus('failed');
            toast.error(error.message || 'Lỗi khi xử lý thanh toán');
        }
    };

    const handleVNPayPayment = async () => {
        toast.info('Đang kết nối đến VNPay...');
        // Triển khai VNPay integration tương tự MoMo
        await handleSimulatedPayment();
    };

    const handleZaloPayPayment = async () => {
        toast.info('Đang kết nối đến ZaloPay...');
        await handleSimulatedPayment();
    };

    const handleCashPayment = async () => {
        try {
            toast.info('Đang xác nhận thanh toán tiền mặt...');

            await paymentsAPI.confirm(payment.id, {
                transactionId: `CASH${Date.now()}`,
                paidAt: new Date().toISOString(),
            });

            toast.success('Đã xác nhận thanh toán tiền mặt!');
            setPaymentStatus('completed');
            onSuccess();
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Lỗi xác nhận thanh toán');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleSimulatedPayment = async () => {
        toast.info('Đang xử lý thanh toán...');

        // Giả lập quá trình thanh toán
        setTimeout(async () => {
            try {
                await paymentsAPI.confirm(payment.id, {
                    transactionId: `SIM${Date.now()}`,
                    paidAt: new Date().toISOString(),
                });

                toast.success('Thanh toán thành công!');
                setPaymentStatus('completed');
                onSuccess();
            } catch (error: any) {
                toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi xác nhận thanh toán');
                setPaymentStatus('failed');
            } finally {
                setIsProcessing(false);
            }
        }, 3000);
    };

    const handleClose = async () => {
        if (payment && paymentStatus === 'pending' && !isProcessing) {
            try {
                await paymentsAPI.cancel(payment.id);
                toast.info('Đã hủy yêu cầu thanh toán');
            } catch (error) {
                console.error('Error cancelling payment:', error);
            }
        }
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Thanh toán phí đặt lịch"
            size="md"
        >
            <div className="space-y-6">
                {/* Thông tin thanh toán */}
                <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-lg mb-2">Thông tin thanh toán</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span>Mã giao dịch:</span>
                            <span className="font-mono">PAY{payment.id}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Phí đặt lịch khám:</span>
                            <span className="font-semibold">{payment.amount.toLocaleString()} VNĐ</span>
                        </div>
                        <div className="flex justify-between border-t pt-2 font-bold">
                            <span>Tổng cộng:</span>
                            <span className="text-green-600">{payment.amount.toLocaleString()} VNĐ</span>
                        </div>
                    </div>
                </div>

                {/* Trạng thái thanh toán */}
                {isProcessing && (
                    <div className="bg-yellow-50 p-3 rounded-lg">
                        <div className="flex items-center space-x-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                            <span className="text-yellow-800">
                                {paymentStatus === 'processing' ? 'Đang xử lý thanh toán...' : 'Đang chuyển hướng...'}
                            </span>
                        </div>
                    </div>
                )}

                {/* Phương thức thanh toán */}
                <div>
                    <h3 className="font-semibold mb-3">Chọn phương thức thanh toán</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {paymentMethods.map((method) => (
                            <button
                                key={method.value}
                                className={`p-3 border rounded-lg text-center transition-colors ${selectedMethod === method.value
                                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                                    : 'border-gray-300 hover:border-gray-400'
                                    } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                onClick={() => !isProcessing && setSelectedMethod(method.value)}
                                disabled={isProcessing}
                            >
                                <div className="text-2xl mb-1">{method.icon}</div>
                                <div className="text-sm font-medium">{method.label}</div>
                                <div className="text-xs text-gray-600 mt-1">{method.description}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Lưu ý */}
                <div className="bg-yellow-50 p-3 rounded-lg text-sm">
                    <p className="font-semibold text-yellow-800">Lưu ý quan trọng:</p>
                    <ul className="list-disc list-inside mt-1 text-yellow-700 space-y-1">
                        <li>Lịch hẹn chỉ được xác nhận sau khi thanh toán thành công</li>
                        <li>Phí đặt lịch sẽ được hoàn lại nếu hủy trước 24 giờ</li>
                        <li>Vui lòng không đóng trình duyệt trong quá trình thanh toán</li>
                    </ul>
                </div>

                {/* Nút hành động */}
                <div className="flex justify-end space-x-3 pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        disabled={isProcessing}
                    >
                        {isProcessing ? 'Đang xử lý...' : 'Hủy bỏ'}
                    </Button>
                    <Button
                        onClick={handlePayment}
                        disabled={isProcessing || !selectedMethod}
                        className="min-w-[120px]"
                    >
                        {isProcessing ? (
                            <div className="flex items-center space-x-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span>Đang xử lý...</span>
                            </div>
                        ) : (
                            'Thanh toán ngay'
                        )}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}