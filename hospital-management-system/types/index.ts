// types/index.ts
export interface User {
    id: string;
    username: string;
    email: string;
    password?: string;
    role: 'admin' | 'doctor' | 'nurse' | 'receptionist' | 'patient';
    status: 'active' | 'inactive' | 'pending';
    profileId?: string;
    lastLogin?: string;
    createdAt: string;
    updatedAt: string;
}
export interface Payment {
    id: string;
    appointmentId?: string | null; // Cho phép null
    patientId: string;
    doctorId: string;
    departmentId: string;
    amount: number;
    paymentMethod: string;
    status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded';
    transactionId?: string;
    appointmentDate: string;
    appointmentTime: string;
    reason?: string;
    notes?: string;
    paidAt?: string;
    cancelledAt?: string;
    failureReason?: string;
    type: string;
    createdAt: string;
    updatedAt: string;

    // Relationships (optional)
    appointment?: Appointment;
    patient?: Patient;
    doctor?: Doctor;
    department?: Department;
}
// Thêm interface cho route permissions
export interface RoutePermission {
    path: string;
    roles: User['role'][];
    name: string;
    icon?: string;
}
// Route configuration
export const ROUTE_PERMISSIONS: RoutePermission[] = [
    { path: '/dashboard', roles: ['admin', 'doctor', 'nurse', 'receptionist'], name: 'Dashboard' },
    { path: '/patients', roles: ['admin', 'doctor', 'nurse', 'receptionist'], name: 'Bệnh nhân' },
    { path: '/doctors', roles: ['admin'], name: 'Bác sĩ' },
    { path: '/appointments', roles: ['admin', 'doctor', 'nurse', 'receptionist'], name: 'Lịch hẹn' },
    { path: '/departments', roles: ['admin'], name: 'Khoa phòng' },
    { path: '/medical-records', roles: ['admin', 'doctor'], name: 'Hồ sơ bệnh án' },
    { path: '/users', roles: ['admin'], name: 'Quản lý User' },
    { path: '/settings', roles: ['admin', 'doctor', 'nurse', 'receptionist'], name: 'Cài đặt' },
];
export interface Patient {
    id: string;
    fullName: string;
    gender: 'male' | 'female' | 'other';
    dateOfBirth: string;
    phoneNumber: string;
    email?: string;
    address?: string;
    identificationNumber?: string;
    insuranceNumber?: string;
    emergencyContact?: string;
    emergencyPhone?: string;
    bloodType?: string;
    allergies?: string;
    medicalHistory?: string;
    status: 'active' | 'inactive';
    createdAt: string;
    updatedAt: string;
}

export interface Doctor {
    id: string;
    fullName: string;
    specialization: string;
    qualification?: string;
    experience?: number;
    phoneNumber?: string;
    email?: string;
    image?: string;
    avatar?: string;
    workingHours?: Record<string, any>;
    availableDays?: string[];
    consultationFee?: number;
    description?: string;
    departmentId?: string;
    status: 'active' | 'on_leave' | 'inactive';
    createdAt: string;
    updatedAt: string;
    roomNumber: string
}

export interface Appointment {
    id: string;
    patientId: number;
    doctorId: string;
    departmentId: string;
    appointmentDate: string;
    appointmentTime: string;
    reason?: string;
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
    notes?: string;
    cancellationReason?: string;
    paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
    amount: number;
    createdAt: string;
    updatedAt: string;
    patient?: Patient;
    doctor?: Doctor;
    department?: Department;
}

export interface Department {
    id: string;
    name: string;
    description?: string;
    headDoctorId?: string;
    contactNumber?: string;
    status: 'active' | 'inactive';
    createdAt: string;
    updatedAt: string;
}

export interface MedicalRecord {
    id: string;
    patientId: string;
    doctorId: string;
    appointmentId?: number;
    diagnosis: string;
    symptoms?: string;
    prescription?: string;
    tests?: string;
    testResults?: string;
    notes?: string;
    followUpDate?: string;
    height?: number;
    weight?: number;
    bloodPressure?: string;
    temperature?: number;
    createdAt: string;
    updatedAt: string;
    patient?: Patient;
    doctor?: Doctor;
    appointment?: Appointment;
}

// Thêm vào file types/index.ts
export interface ApiResponse<T = any> {
    data?: T;
    message?: string;
    total?: number;
    count?: number;
    patients?: Patient[];
    doctors?: Doctor[];
    appointments?: Appointment[];
    totalPatients?: number;
    totalDoctors?: number;
    totalAppointments?: number;
}

export interface PaginationParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    gender?: string;
    departmentId?: string;
    date?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}