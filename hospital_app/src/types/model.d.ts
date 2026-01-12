export { };

declare global {
    interface IBackendRes<T> {
        error?: string | string[];
        message: string | string[] | any;
        statusCode: number | string;
        data?: T;
        user?: T;
        doctors?: T;
        totalDoctors?: number
        totalDepartments?: number
        success?: any
        availableSlots?: any
        appointment?: any
        bookedSlots?: any
        medicalRecords?: any
        patient?: any


    }

    interface IModelPaginate<T> {
        meta: {
            current: number;
            pageSize: number;
            pages: number;
            total: number;
        },
        results: T[]
    }

    interface IRegister {
        id: string;
    }

    interface IUserLogin {
        userData: {
            email: string;
            id: number;
            username: string;
            role: string;
            status: any;
            profileId: any;
            avatar: any
        }



        token: string;
        patient: IPatient
    }

    interface IPatient {
        id: number
        userId: number
        fullName: string
        gender: string
        dateOfBirth: any
        phoneNumber: string
        email: string
        address: string
        identificationNumber: string
        insuranceNumber: string
        emergencyContact: string
        emergencyPhone: string
        bloodType: string
        allergies: string
        medicalHistory: string
        status: string
        patient: any
    }

    interface IAppointment {
        id: number
        patientId: number
        doctorId: number
        departmentId: number
        appointmentDate: any
        appointmentTime: any
        reason: string
        status: string
        paymentStatus: string
        notes: string
        cancellationReason: string
        amount: number
        totalAppointments: number
        appointments: any
        Doctor: IDoctor
        Department: IDepartment
        isCancelled: boolean
    }

    interface IDepartment {
        id: number
        name: string
        description: string
        headDoctorId: number
        contactNumber: string
        status: string
        matchType?: 'symptom' | 'department';
        matchedSymptom?: string;
        relevanceScore?: number;

    }

    interface IDoctor {
        id: number
        fullName: string
        specialization: string
        description: string
        // ↓↓↓ THÊM TRƯỜNG HÌNH ẢNH ↓↓↓
        image: string
        avatar: string
        // ↑↑↑ THÊM TRƯỜNG HÌNH ẢNH ↑↑↑
        qualification: string
        experience: number
        phoneNumber: string
        email: string
        workingHours: JSON
        availableDays: JSON
        consultationFee: number
        status: string
        departmentId: any
        Department: IDepartment
        averageRating?: number;
        totalReviews?: number;
        ratingCount?: {
            1: number;
            2: number;
            3: number;
            4: number;
            5: number;
        };

    }
    interface IQuickAction {
        icon: 'medical' | 'calendar' | 'document-text' | 'location';
        color: string;
        text: string;
        onPress: () => void;
    }

    interface IMedicalRecord {
        id: number
        patientId: number
        doctorId: number
        appointmentId: number
        diagnosis: string
        symptoms: string
        prescription: string
        tests: string
        testResults: string
        notes: string
        followUpDate: Date
        height: number
        weight: number
        bloodPressure: string
        temperature: number
        createdAt: any
    }



    interface IHomeDataHook {
        refreshing: boolean;
        departments: Department[];
        doctors: Doctor[];
        doctorsCount: { [key: number]: number };
        appointments: Appointment[];
        loadingAppointments: boolean;
        onRefresh: () => Promise<void>;
        getDoctorsCount: (departmentId: number) => number;
        getExperiencedDoctors: () => Doctor[];
    }
    interface IAppointmentHook {
        refreshing: boolean;
        appointments: Appointment[];
        loadingAppointments: boolean;
        onRefresh: () => Promise<void>;
        fetchAppointments: () => Promise<void>;
        checkAndCancelExpiredAppointments: () => Promise<void>;
    }

    interface ICancellationReason {
        id: string;
        text: string;
    }
    interface IBookingFormData {
        fullName: string;
        phone: string;
        gender: string;
        dateOfBirth: string;
        address: string;
        symptoms: string;
    }

    interface ITimeSlot {
        time: string;
        displayTime: string;
        isSelected: boolean;
        isBooked: boolean;
        isAvailable: boolean;
        isPassed: boolean;
        isSelectable: boolean;
    }

    interface IBookingData {
        doctorId: number;
        departmentId: number | null;
        patientId: number;
        appointmentDate: string;
        appointmentTime: string;
        reason: string;
        status: string;
        consultationFee: number;
    }

    interface IAvailableSlotsResponse {
        success: boolean;
        availableSlots: string[];
        bookedSlots: string[];
        message?: string;
    }
    interface IPatientFormData {
        username: string;
        fullName: string;
        email: string;
        phoneNumber: string;
        dateOfBirth: string;
        address: string;
        gender: string;
        identificationNumber: string;
        insuranceNumber: string;
        emergencyContact: string;
        emergencyPhone: string;
        bloodType: string;
        allergies: string;
        medicalHistory: string;
        avatar: string;
    }

    interface IPatientUpdateData {
        fullName: string;
        phoneNumber: string;
        dateOfBirth: string;
        address: string;
        gender: string;
        identificationNumber: string;
        insuranceNumber: string;
        emergencyContact: string;
        emergencyPhone: string;
        bloodType: string;
        allergies: string;
        medicalHistory: string;
    }

    interface IUserUpdateData {
        username: string;
        avatar: string;
    }

    interface IImagePickerResult {
        canceled: boolean;
        assets?: Array<{
            uri: string;
            width: number;
            height: number;
            type?: string;
            fileName?: string;
            fileSize?: number;
        }>;
    }

    interface IFormInputProps {
        label: string;
        value: string;
        onChange: (value: string) => void;
        placeholder?: string;
        multiline?: boolean;
        keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
        autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
        editable?: boolean;
        selectTextOnFocus?: boolean;
        style?: any;
    }

    interface IFormSelectProps {
        label: string;
        value: string;
        onValueChange: (value: string) => void;
        items: Array<{ label: string; value: string }>;
        placeholder?: { label: string; value: null };
    }
    export interface IReview {
        id: number;
        doctorId: number;
        patientId: number;
        appointmentId?: number;
        rating: number; // 1-5, mặc định 4
        comment?: string;
        isAnonymous: boolean;
        status: 'pending' | 'approved' | 'rejected';
        createdAt: string;
        updatedAt: string;
        Patient?: {
            id: number;
            fullName: string;
            User?: {
                avatar?: string;
            };
        };
    }

    export interface IRatingStats {
        averageRating: number;
        totalReviews: number;
        ratingDistribution: {
            1: number;
            2: number;
            3: number;
            4: number;
            5: number;
        };
    }

    export interface ICreateReviewRequest {
        doctorId: number;
        appointmentId?: number;
        rating?: number; // Optional, mặc định 4
        comment?: string;
        isAnonymous?: boolean;
    }

    export interface IUpdateReviewRequest {
        rating?: number;
        comment?: string;
        isAnonymous?: boolean;
    }
    // types/ai-assistant.ts
    export interface IAIChatRequest {
        message: string;
        history?: Array<{
            text: string;
            isUser: boolean;
            timestamp: Date;
        }>;
    }

    export interface IAIChatResponse {
        response: string;
        type: 'text' | 'symptom_analysis' | 'department_suggestion' | 'doctor_recommendation';
        data?: any;
    }

    export interface ISymptomAnalysis {
        severity: 'low' | 'medium' | 'high' | 'emergency';
        recommendedDepartments: string[];
        urgency: string;
        advice: string;
    }
    // export interface IHomeDataHook {
    //     // State
    //     refreshing: boolean;
    //     deparment: IDepartment[];
    //     doctors: IDoctor[];
    //     doctorsCount: { [key: number]: number };
    //     appointments: IAppointment[];
    //     loadingAppointments: boolean;

    //     // Computed values
    //     experiencedDoctors: IDoctor[];
    //     topRatedDoctors: IDoctor[];
    //     availableDoctors: IDoctor[];

    //     // Actions
    //     onRefresh: () => Promise<void>;
    //     getDoctorsCount: (departmentId: number) => number;
    //     getExperiencedDoctors: () => IDoctor[];
    //     refreshAppointments: () => Promise<void>;
    //}

}