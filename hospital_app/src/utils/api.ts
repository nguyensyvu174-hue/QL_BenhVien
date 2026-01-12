import axios from "@/utils/axios.customize";

import { Platform } from "react-native";



export const loginAPI = (email: string, password: string) => {
    const url = `/api/auth/login`;
    return axios.post<IBackendRes<IUserLogin>>(url, { email, password });
}
export const registerAPI = (email: string, password: string, username: string, avatar?: any) => {
    const url = `/api/auth/register`;
    return axios.post<IBackendRes<IRegister>>(url, { email, password, username, avatar });
}

export const updateAvatarAPI = (avatar: string) => {
    const url = `/api/auth/avatar`;
    return axios.put<IBackendRes<{ avatar: string }>>(url, { avatar });
}
export const uploadAvatarAPI = (formData: any) => {
    const url = `/api/auth/avatar/upload`;
    return axios.put<IBackendRes<any>>(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });

}
export const uploadAvatarRegisterAPI = (formData: any) => {
    const url = `/api/auth/upload-avatar-public`;
    return axios.post<IBackendRes<any>>(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });

}
export const verifyCodeAPI = (email: string, code: string) => {
    const url = `/api/verification/verify`;
    return axios.post<IBackendRes<IRegister>>(url, { email, code });
}
export const resendCodeAPI = (email: string) => {
    const url = `/api/verification/resend`;
    return axios.post<IBackendRes<IRegister>>(url, { email });
}
export const patientAPI = (fullName: any,
    email: any,

    // Patient Information
    gender: any,
    dateOfBirth: any,
    phoneNumber: any,
    address: any,
    identificationNumber: any,
    insuranceNumber: any,
    emergencyContact: any,
    emergencyPhone: any,
    bloodType: any,
    allergies: any,
    medicalHistory: any) => {
    const url = `/api/patients`;
    return axios.post<IBackendRes<IPatient>>(url, {
        fullName,
        email,

        // Patient Information
        gender,
        dateOfBirth,
        phoneNumber,
        address,
        identificationNumber,
        insuranceNumber,
        emergencyContact,
        emergencyPhone,
        bloodType,
        allergies,
        medicalHistory
    });
}
export const getAccountAPI = () => {
    const url = `/api/auth/account`;
    return axios.get<IBackendRes<IUserLogin>>(url);
}





export const getURLBaseBackend = () => {
    const backend = Platform.OS === "android"
        ? process.env.EXPO_PUBLIC_ANDROID_API_URL
        : process.env.EXPO_PUBLIC_IOS_API_URL;

    return backend;
}
export const getAllAppointmentsAPI = (params?: {
    page?: any;
    limit?: any;
    search?: any;
    status?: any;
    date?: any;
    doctorId?: any;
    patientId?: any;
}) => {
    const url = `/api/appointments`;
    return axios.get<IBackendRes<IAppointment>>(url, {
        params, // axios sẽ tự convert thành query string
    });
};
export const getAllDepartmentAPI = (params?: {
    limit?: any;
    search?: any
}) => {
    const url = `/api/departments`;
    return axios.get<IBackendRes<any>>(url, { params, });
}
export const getAllDoctorAPI = (params?: {
    limit?: any;
    departmentId?: number;
    specialization?: any;
    minRating?: number;
}) => {
    const url = `/api/doctors`;
    return axios.get<IBackendRes<any>>(url, {
        params, // axios sẽ tự convert thành query string
    });
}
export const getDoctorByIdAPI = (id: number) => {
    const url = `/api/doctors/${id}`;
    return axios.get<IBackendRes<IDoctor>>(url);
};

// utils/api.js
export const getAvailableSlotsAPI = async (params?: {
    doctorId?: any;
    date?: any;
}) => {

    const url = `/api/doctors/appointments/slots`;
    return axios.get<IBackendRes<IDoctor>>(url, {
        params, // axios sẽ tự convert thành query string
    });

};
export const getCancelAppoimentdAPI = (id: number, cancellationReason?: string) => {
    const url = `/api/appointments/${id}/cancel`;
    const body = cancellationReason ? { cancellationReason } : {};
    return axios.patch<IBackendRes<IAppointment>>(url, body);
};

// utils/api.js
export const createAppointmentAPI = async (appointmentData: any) => {
    const url = `/api/appointments`;
    return axios.post<IBackendRes<IAppointment>>(url, appointmentData);
};
export const getAllMedicalRecordsAPI = async (params?: {

    appointmentId?: any
}) => {

    const url = `/api/medical-records`;
    return axios.get<IBackendRes<IMedicalRecord>>(url, {
        params, // axios sẽ tự convert thành query string
    });

};
export const updateAppointmentAPI = (id: number, updateData: any) => {
    const url = `/api/appointments/${id}`;
    return axios.put<IBackendRes<IAppointment>>(url, updateData);
};
export const changePasswordAPI = (currentPassword: string, newPassword: string) => {
    const url = `/api/auth/change-password`;
    return axios.put<IBackendRes<any>>(url, { currentPassword, newPassword });
};
export const updatePatientAPI = (id: number, patientData: any) => {
    const url = `/api/patients/${id}`;
    return axios.put<IBackendRes<IPatient>>(url, patientData);
};

export const updateUserAPI = (id: number, userData: any) => {
    const url = `/api/auth/users/${id}`;
    return axios.put<IBackendRes<IUserLogin>>(url, userData);
};

// API Quên mật khẩu
export const forgotPasswordAPI = (email: string) => {
    const url = `/api/auth/forgot-password`;
    return axios.post<IBackendRes<any>>(url, { email });
}

export const verifyResetCodeAPI = (email: string, code: string) => {
    const url = `/api/auth/verify-reset-code`;
    return axios.post<IBackendRes<{ resetToken: string; email: string }>>(url, { email, code });
}

export const resetPasswordAPI = (email: string, newPassword: string) => {
    const url = `/api/auth/reset-password`;
    return axios.post<IBackendRes<any>>(url, { email, newPassword });
}

export const resendResetCodeAPI = (email: string) => {
    const url = `/api/auth/resend-reset-code`;
    return axios.post<IBackendRes<any>>(url, { email });
}
export const searchSymptomsAPI = (searchTerm: string) => {

    const url = `/api/departments/search/symptoms`
    return axios.get<IBackendRes<any>>(url, {
        params: { search: searchTerm }
    });
};
// AI Assistant APIs
// Thêm vào file api.ts của bạn
export const chatWithAIAssistantAPI = (message: string, conversationHistory?: any[]) => {
    const url = `/api/ai/chat`;
    return axios.post<IBackendRes<{
        response: string;
        suggestedActions?: string[];
        requiresFollowUp?: boolean;
        intent?: string;
    }>>(url, { message, conversationHistory });
}
export const currencyFormatter = (value: any) => {
    const options = {
        significantDigits: 2,
        thousandsSeparator: '.',
        decimalSeparator: ',',
        symbol: 'đ'
    }

    if (typeof value !== 'number') value = 0.0
    value = value.toFixed(options.significantDigits)

    const [currency, decimal] = value.split('.')
    return `${currency.replace(
        /\B(?=(\d{3})+(?!\d))/g,
        options.thousandsSeparator
    )} ${options.symbol}`
}





