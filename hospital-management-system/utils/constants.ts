export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const USER_ROLES = {
    ADMIN: 'admin',
    DOCTOR: 'doctor',
    NURSE: 'nurse',
    RECEPTIONIST: 'receptionist',
    PATIENT: 'patient',
} as const;

export const APPOINTMENT_STATUS = {
    SCHEDULED: 'scheduled',
    CONFIRMED: 'confirmed',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    NO_SHOW: 'no_show',
} as const;

export const PATIENT_STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
} as const;

export const DOCTOR_STATUS = {
    ACTIVE: 'active',
    ON_LEAVE: 'on_leave',
    INACTIVE: 'inactive',
} as const;