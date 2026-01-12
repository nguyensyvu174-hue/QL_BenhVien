// contexts/AppContext.tsx
import { createContext, useContext, useState, useEffect } from "react";
import { getAllDepartmentAPI, getAllDoctorAPI } from '@/utils/api';

interface Doctor {
    id: number;
    fullName: string;
    specialization: string;
    description: string;
    departmentId: number;
    image?: string;
    avatar?: string;
    qualification?: string;
    experience?: number;
    roomNumber?: string;
    phoneNumber?: string;
    email?: string;
    workingHours?: any;
    availableDays?: string[];
    consultationFee?: number;
    status: string;
    averageRating: number;
    totalReviews: number;
    ratingCount?: any;
}

interface Department {
    id: number;
    name: string;
    description: string;
    headDoctorId?: number;
    contactNumber?: string;
    status: string;
    icon?: string;
    waitingTime?: string;
}



interface AppContextType {
    // Theme và App State
    theme: string;
    setTheme: (v: string) => void;
    appState: IUserLogin | null;
    setAppState: (v: any) => void;

    // Department Data
    departments: Department[];
    doctors: Doctor[];
    doctorsCount: { [key: number]: number };
    departmentLoading: boolean;
    departmentError: string | null;

    // Department Actions
    fetchDepartments: () => Promise<void>;
    fetchDoctors: () => Promise<void>;
    refreshDepartmentData: () => Promise<void>;
    refreshDoctorData: () => Promise<void>;
    getDoctorsByDepartment: (departmentId: number) => Doctor[];
    getDoctorsCount: (departmentId: number) => number;
    searchDepartments: (query: string) => Promise<Department[]>;

}

const AppContext = createContext<AppContextType | null>(null);

interface IProps {
    children: React.ReactNode;
}

const AppProvider = (props: IProps) => {
    const [theme, setTheme] = useState<string>("eric-light");
    const [appState, setAppState] = useState<IUserLogin | null>(null);

    // Department States
    const [departments, setDepartments] = useState<Department[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [doctorsCount, setDoctorsCount] = useState<{ [key: number]: number }>({});
    const [departmentLoading, setDepartmentLoading] = useState<boolean>(false);
    const [departmentError, setDepartmentError] = useState<string | null>(null);

    // Tính toán số lượng bác sĩ cho mỗi khoa
    const calculateDoctorsCount = (doctorsList: Doctor[]) => {
        const countMap: { [key: number]: number } = {};

        doctorsList.forEach((doctor: Doctor) => {
            const deptId = doctor.departmentId;
            if (deptId) {
                countMap[deptId] = (countMap[deptId] || 0) + 1;
            }
        });

        setDoctorsCount(countMap);
    };
    // Trong AppProvider, thêm các function này

    // Lấy danh sách phòng ban
    const fetchDepartments = async (): Promise<void> => {
        try {
            setDepartmentLoading(true);
            const res = await getAllDepartmentAPI();
            setDepartments(res.data);
            setDepartmentError(null);
        } catch (error) {
            console.error('Error fetching departments:', error);
            setDepartmentError('Không thể tải danh sách khoa phòng');
        } finally {
            setDepartmentLoading(false);
        }
    };

    // Lấy danh sách bác sĩ
    const fetchDoctors = async (): Promise<void> => {
        try {
            setDepartmentLoading(true);
            const res = await getAllDoctorAPI({ limit: 100 });
            if (res.doctors) {
                setDoctors(res.doctors);
                calculateDoctorsCount(res.doctors);
            }
            setDepartmentError(null);
        } catch (error) {
            console.error('Error fetching doctors:', error);
            setDepartmentError('Không thể tải danh sách bác sĩ');
        } finally {
            setDepartmentLoading(false);
        }
    };

    // Refresh cả hai loại dữ liệu
    const refreshDepartmentData = async (): Promise<void> => {
        await Promise.all([fetchDepartments(), fetchDoctors()]);
    };
    const refreshDoctorData = async (): Promise<void> => {
        await Promise.all([fetchDoctors()]);
    };

    // Lấy bác sĩ theo khoa
    const getDoctorsByDepartment = (departmentId: number): Doctor[] => {
        return doctors.filter(doctor => doctor.departmentId === departmentId);
    };

    // Lấy số lượng bác sĩ theo khoa
    const getDoctorsCount = (departmentId: number): number => {
        return doctorsCount[departmentId] || 0;
    };

    // Tìm kiếm khoa
    const searchDepartments = async (query: string): Promise<Department[]> => {
        try {
            if (query.trim() === '') {
                return departments;
            }

            const filtered = await getAllDepartmentAPI({ search: query });
            return filtered.data;
        } catch (error) {
            console.error('Error searching departments:', error);
            return [];
        }
    };

    // Load dữ liệu khi component mount
    useEffect(() => {
        refreshDepartmentData();
    }, []);

    return (
        <AppContext.Provider value={{
            // Theme và App State
            theme,
            setTheme,
            appState,
            setAppState,

            // Department Data
            departments,
            doctors,
            doctorsCount,
            departmentLoading,
            departmentError,

            // Department Actions
            fetchDepartments,
            fetchDoctors,
            refreshDepartmentData,
            getDoctorsByDepartment,
            getDoctorsCount,
            searchDepartments,
            refreshDoctorData
        }}>
            {props.children}
        </AppContext.Provider>
    );
};

export const useCurrentApp = () => {
    const currentApp = useContext(AppContext);

    if (!currentApp) {
        throw new Error(
            "useCurrentApp has to be used within <AppProvider>"
        );
    }

    return currentApp;
};

export default AppProvider;