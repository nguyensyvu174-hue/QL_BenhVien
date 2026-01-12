// lib/api.ts
import axios from 'axios';
import {
    User,
    Patient,
    Doctor,
    Appointment,
    Department,
    MedicalRecord,
    PaginationParams
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

// Request interceptor
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);
// Payments API
export const paymentsAPI = {
    // Tạo yêu cầu thanh toán mới (chưa tạo appointment)
    initiate: async (data: {
        patientId: string;
        doctorId: string;
        departmentId: string;
        appointmentDate: string;
        appointmentTime: string;
        reason?: string;
        notes?: string;
        amount: number;
        paymentMethod?: string;
    }) => {
        const response = await api.post('/payments/initiate', data);
        return response.data;
    },
    createMoMoPayment: async (paymentId: number) => {
        const response = await api.post(`/payments/${paymentId}/momo`);
        return response.data;
    },



    getMoMoQRCode: async (paymentId: number) => {
        const response = await axios.get(`/payments/${paymentId}/momo/qrcode`);
        return response.data;
    },
    // Thêm method getStatus
    getStatus: async (paymentId: number) => {
        const response = await axios.get(`/payments/${paymentId}/status`);
        return response.data;
    },

    // Cập nhật phương thức thanh toán
    updateMethod: async (paymentId: number, paymentMethod: string) => {
        const response = await api.put(`/payments/${paymentId}/method`, {
            paymentMethod
        });
        return response.data;
    },

    // Xác nhận thanh toán
    confirm: async (paymentId: number, data: {
        transactionId: string;
        paidAt: string;
    }) => {
        const response = await api.post(`/payments/${paymentId}/confirm`, data);
        return response.data;
    },

    // Hủy yêu cầu thanh toán
    cancel: async (paymentId: number) => {
        const response = await api.post(`/payments/${paymentId}/cancel`);
        return response.data;
    },

    // Cập nhật phương thức thanh toán


    // Kiểm tra trạng thái thanh toán
    checkStatus: async (paymentId: string) => {
        const response = await api.get(`/payments/${paymentId}/status`);
        return response.data;
    },

    // Lấy thông tin payment bằng ID
    getById: async (paymentId: string) => {
        const response = await api.get(`/payments/${paymentId}`);
        return response.data;
    },

    // Lấy thông tin thanh toán theo appointmentId
    getByAppointmentId: async (appointmentId: string) => {
        const response = await api.get(`/payments/appointment/${appointmentId}`);
        return response.data;
    },

    // Lấy tất cả payments (cho admin)
    getAll: async (params?: {
        page?: number;
        limit?: number;
        status?: string;
        patientId?: string;
    }) => {
        const response = await api.get('/payments', { params });
        return response.data;
    },

    // Lấy lịch sử thanh toán của patient
    getByPatientId: async (patientId: string) => {
        const response = await api.get(`/payments/patient/${patientId}`);
        return response.data;
    },

    // Webhook để xử lý kết quả thanh toán từ ngân hàng (dành cho server-side)
    handleWebhook: async (webhookData: any) => {
        const response = await api.post('/payments/webhook', webhookData);
        return response.data;
    }
};
// API tích hợp với các ngân hàng (VNPay, Momo, etc.)
export const bankGatewaysAPI = {
    // VNPay Integration
    vnpay: {
        createPayment: async (paymentData: {
            amount: number;
            paymentId: string;
            bankCode?: string;
            locale?: string;
        }) => {
            const response = await api.post('/gateways/vnpay/create-payment', paymentData);
            return response.data;
        },

        checkStatus: async (transactionId: string) => {
            const response = await api.get(`/gateways/vnpay/check-status/${transactionId}`);
            return response.data;
        },

        refund: async (data: {
            transactionId: string;
            amount: number;
            reason?: string;
        }) => {
            const response = await api.post('/gateways/vnpay/refund', data);
            return response.data;
        }
    },

    // MoMo Integration
    momo: {
        createPayment: async (paymentData: {
            amount: number;
            paymentId: string;
            orderInfo?: string;
        }) => {
            const response = await api.post('/gateways/momo/create-payment', paymentData);
            return response.data;
        },

        checkStatus: async (orderId: string) => {
            const response = await api.get(`/gateways/momo/check-status/${orderId}`);
            return response.data;
        }
    },

    // ZaloPay Integration
    zalopay: {
        createPayment: async (paymentData: {
            amount: number;
            paymentId: string;
            description?: string;
        }) => {
            const response = await api.post('/gateways/zalopay/create-payment', paymentData);
            return response.data;
        },

        checkStatus: async (appTransId: string) => {
            const response = await api.get(`/gateways/zalopay/check-status/${appTransId}`);
            return response.data;
        }
    }
};

// Auth API
export const authAPI = {
    login: (credentials: { email: string; password: string }) =>
        api.post('/auth/login', credentials).then(res => res.data),

    register: (userData: any) =>
        api.post('/auth/register', userData).then(res => res.data),

    getProfile: () =>
        api.get('/auth/profile').then(res => res.data),

    logout: () =>
        localStorage.removeItem('token'),

    getAll: (params?: PaginationParams & { search?: string }) =>
        api.get('/auth/users', { params }).then(res => res.data),



    update: (id: string, data: Partial<User> & { username?: string; role?: string; status?: string; profileId?: string }) =>
        api.put(`/auth/users/${id}`, data).then(res => res.data),

    delete: (id: string) =>
        api.delete(`/auth/users/${id}`).then(res => res.data)


};
// Verification API
export const verificationAPI = {
    getAllCodes: (params?: PaginationParams & { search?: string }) =>
        api.get('/verification/codes', { params }).then(res => res.data),

    getCodesByUserId: (userId: string) =>
        api.get(`/verification/codes/user/${userId}`).then(res => res.data),

    sendCode: (email: string) =>
        api.post('/verification/send', { email }).then(res => res.data),

    verifyCode: (data: { email: string; code: string }) =>
        api.post('/verification/verify', data).then(res => res.data),

    resendCode: (email: string) =>
        api.post('/verification/resend', { email }).then(res => res.data),
};

// Patients API
export const patientsAPI = {
    getAll: (params?: PaginationParams & { search?: string }) =>
        api.get('/patients', { params }).then(res => res.data),

    getById: (id: string) =>
        api.get(`/patients/${id}`).then(res => res.data),

    create: (data: Partial<Patient>) =>
        api.post('/patients', data).then(res => res.data),

    update: (id: string, data: Partial<Patient>) =>
        api.put(`/patients/${id}`, data).then(res => res.data),

    delete: (id: string) =>
        api.delete(`/patients/${id}`).then(res => res.data),

    getAppointments: (id: string) =>
        api.get(`/patients/${id}/appointments`).then(res => res.data),

    getMedicalRecords: (id: string) =>
        api.get(`/patients/${id}/medical-records`).then(res => res.data),
};

// Doctors API
// Doctors API - SỬA LẠI PHẦN NÀY
export const doctorsAPI = {
    getAll: (params?: PaginationParams & { departmentId?: string; search?: string, limit?: any }) =>
        api.get('/doctors', { params }).then(res => res.data),

    getById: (id: string) =>
        api.get(`/doctors/${id}`).then(res => res.data),

    // SỬA: Sử dụng FormData cho create và update
    create: (data: FormData | Partial<Doctor>) => {
        const isFormData = data instanceof FormData;
        const config = isFormData ? {
            headers: { 'Content-Type': 'multipart/form-data' }
        } : {};

        return api.post('/doctors', data, config).then(res => res.data);
    },

    update: (id: string, data: FormData | Partial<Doctor>) => {
        const isFormData = data instanceof FormData;
        const config = isFormData ? {
            headers: { 'Content-Type': 'multipart/form-data' }
        } : {};

        return api.put(`/doctors/${id}`, data, config).then(res => res.data);
    },

    delete: (id: string) =>
        api.delete(`/doctors/${id}`).then(res => res.data),

    getAppointments: (id: string, params?: { date?: string }) =>
        api.get(`/doctors/${id}/appointments`, { params }).then(res => res.data),

    getSchedule: (id: string) =>
        api.get(`/doctors/${id}/schedule`).then(res => res.data),

    getAvailableSlots: (doctorId: string, date: string) =>
        api.get(`/doctors/appointments/slots`, {
            params: { doctorId, date }
        }).then(res => res.data),

    // API upload ảnh riêng (nếu cần)
    uploadAvatar: (id: string, formData: FormData) =>
        api.post(`/doctors/${id}/upload-image`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }).then(res => res.data),
};

// Appointments API
export const appointmentsAPI = {
    getAll: (params?: PaginationParams & {
        date?: string;
        status?: string;
        doctorId?: string;
        patientId?: string,
        search?: string,

    }) =>
        api.get('/appointments', { params }).then(res => res.data),

    getById: (id: string) =>
        api.get(`/appointments/${id}`).then(res => res.data),

    create: (data: Partial<Appointment>) =>
        api.post('/appointments', data).then(res => res.data),

    update: (id: string, data: Partial<Appointment>) =>
        api.put(`/appointments/${id}`, data).then(res => res.data),

    delete: (id: string) =>
        api.delete(`/appointments/${id}`).then(res => res.data),

    cancel: (id: string, cancellationReason?: string) => {
        const body = cancellationReason ? { cancellationReason } : {};
        return api.patch(`/appointments/${id}/cancel`, body).then(res => res.data);
    }
};

// Departments API
export const departmentsAPI = {
    getAll: (params?: PaginationParams) =>
        api.get('/departments', { params }).then(res => res.data),

    getById: (id: string) =>
        api.get(`/departments/${id}`).then(res => res.data),

    create: (data: Partial<Department>) =>
        api.post('/departments', data).then(res => res.data),

    update: (id: string, data: Partial<Department>) =>
        api.put(`/departments/${id}`, data).then(res => res.data),

    delete: (id: string) =>
        api.delete(`/departments/${id}`).then(res => res.data),

    getDoctors: (id: string) =>
        api.get(`/departments/${id}/doctors`).then(res => res.data),
};

// Medical Records API
export const medicalRecordsAPI = {
    getAll: (params?: PaginationParams & { patientId?: string, doctorId?: any, search?: string }) =>
        api.get('/medical-records', { params }).then(res => res.data),

    getById: (id: string) =>
        api.get(`/medical-records/${id}`).then(res => res.data),

    create: (data: Partial<MedicalRecord>) =>
        api.post('/medical-records', data).then(res => res.data),

    update: (id: string, data: Partial<MedicalRecord>) =>
        api.put(`/medical-records/${id}`, data).then(res => res.data),

    delete: (id: string) =>
        api.delete(`/medical-records/${id}`).then(res => res.data),

    getPatientHistory: (patientId: string) =>
        api.get(`/medical-records/patient/${patientId}/history`).then(res => res.data),
    // THÊM API MỚI - Lấy danh sách bệnh nhân của bác sĩ
    getDoctorPatients: (doctorId?: string) => {
        // Nếu không có doctorId, sẽ lấy bệnh nhân của bác sĩ đang đăng nhập
        const url = doctorId
            ? `/medical-records/doctor/${doctorId}/patients`
            : '/medical-records/doctor/current/patients';
        return api.get(url).then(res => res.data);
    }
};

// Dashboard API
export const dashboardAPI = {
    getStats: () =>
        api.get('/dashboard/stats').then(res => res.data),

    getRecentActivities: () =>
        api.get('/dashboard/activities').then(res => res.data),
};
// Bổ sung vào lib/api.ts



// Medical Records API


// Settings API
export const settingsAPI = {
    get: () => api.get('/settings').then(res => res.data),
    update: (data: any) => api.put('/settings', data).then(res => res.data),
    getSystemInfo: () => api.get('/settings/system-info').then(res => res.data),
};

// Statistics API
export const statisticsAPI = {
    getAppointmentStats: (params?: { startDate?: string; endDate?: string }) =>
        api.get('/statistics/appointments', { params }).then(res => res.data),

    getRevenueStats: (params?: { startDate?: string; endDate?: string }) =>
        api.get('/statistics/revenue', { params }).then(res => res.data),

    getPatientStats: () =>
        api.get('/statistics/patients').then(res => res.data),

    getDoctorStats: () =>
        api.get('/statistics/doctors').then(res => res.data),
};
export const reviewsAPI = {
    getDoctorReviews: (doctorId: string, params?: any) =>
        api.get(`/review/doctor/${doctorId}/reviews`, { params }).then(res => res.data),
    // ... các hàm khác
};
export default api;