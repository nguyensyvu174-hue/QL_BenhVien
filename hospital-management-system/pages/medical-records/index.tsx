'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { medicalRecordsAPI, patientsAPI, doctorsAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Filter, FileText, User, Stethoscope, Calendar, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'react-toastify';
import MedicalRecordForm from '@/components/medical-records/medical-record-form';
import { formatDate } from '@/lib/utils';

export default function MedicalRecordsPage() {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPatient, setSelectedPatient] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState<any>(null);
    const queryClient = useQueryClient();

    // Lấy doctorId từ user nếu role là doctor
    const currentDoctorId = user?.role === 'doctor' ? user?.profileId : undefined;

    const { data: recordsData, isLoading } = useQuery({
        queryKey: ['medical-records', searchTerm, selectedPatient, currentDoctorId],
        queryFn: () => medicalRecordsAPI.getAll({
            search: searchTerm,
            patientId: selectedPatient,
            // Chỉ truyền doctorId nếu user là doctor
            doctorId: currentDoctorId
        }),
        enabled: ['admin', 'doctor'].includes(user?.role || ''),
    });

    // Lấy danh sách bệnh nhân - khác nhau giữa admin và doctor
    const { data: patientsData } = useQuery({
        queryKey: ['patients', currentDoctorId],
        queryFn: () =>
            user?.role === 'doctor'
                ? medicalRecordsAPI.getDoctorPatients(currentDoctorId) // Bệnh nhân đã đặt lịch với bác sĩ
                : patientsAPI.getAll({ limit: 100 }), // Tất cả bệnh nhân cho admin
        enabled: ['admin', 'doctor'].includes(user?.role || ''),
    });

    const { data: doctorsData } = useQuery({
        queryKey: ['doctors'],
        queryFn: () => doctorsAPI.getAll({ limit: 100 }),
        enabled: user?.role === 'admin', // Chỉ admin cần danh sách bác sĩ
    });

    const deleteMutation = useMutation({
        mutationFn: medicalRecordsAPI.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['medical-records'] });
            toast.success('Xóa hồ sơ bệnh án thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Lỗi khi xóa hồ sơ bệnh án');
        },
    });

    if (!['admin', 'doctor'].includes(user?.role || '')) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-600">Truy cập bị từ chối</h1>
                    <p className="text-gray-600 mt-2">Chỉ Administrator và Bác sĩ có quyền truy cập trang này</p>
                </div>
            </div>
        );
    }

    const records = recordsData?.medicalRecords || recordsData?.rows || [];

    // SỬA: Xử lý dữ liệu bệnh nhân đúng cách
    let patients = [];
    if (user?.role === 'doctor') {
        // API getDoctorPatients trả về { success: true, data: { patients: [...] } }
        patients = patientsData?.data?.patients || patientsData?.patients || [];
    } else {
        // API patientsAPI.getAll trả về { patients: [...] } hoặc { rows: [...] }
        patients = patientsData?.patients || patientsData?.rows || [];
    }

    const doctors = doctorsData?.doctors || doctorsData?.rows || [];


    const handleCreate = () => {
        setEditingRecord(null);
        setIsFormOpen(true);
    };

    const handleEdit = (record: any) => {
        setEditingRecord(record);
        setIsFormOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Bạn có chắc muốn xóa hồ sơ bệnh án này?')) {
            await deleteMutation.mutateAsync(id);
        }
    };

    const getPatientName = (patientId: string) => {
        const patient = patients.find((p: any) => p.id === patientId);
        console.log('check data: ', patients)
        return patient?.fullName || 'Bệnh nhân';
    };

    const getDoctorName = (doctorId: string) => {
        const doctor = doctors.find((d: any) => d.id === doctorId);
        return doctor?.fullName || 'Bác sĩ';
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        {user?.role === 'doctor' ? 'Hồ sơ Bệnh án của tôi' : 'Hồ sơ Bệnh án'}
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Tổng cộng {records.length} hồ sơ

                    </p>
                </div>
                <Button onClick={handleCreate}>
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm Hồ sơ
                </Button>
            </div>

            {/* Search and Filter */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Tìm kiếm hồ sơ..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    <select
                        value={selectedPatient}
                        onChange={(e) => setSelectedPatient(e.target.value)}
                        className="border rounded-md px-3 py-2 text-sm"
                    >
                        <option value="">Tất cả bệnh nhân</option>
                        {records.map((patient: any) => (
                            <option key={patient.Patient.id} value={patient.Patient.id}>
                                {patient.Patient.fullName}

                                {user?.role === 'doctor' && patient.lastAppointment && (
                                    ` (${formatDate(patient.lastAppointment)})`
                                )}
                            </option>
                        ))}
                    </select>

                    <Button variant="outline" onClick={() => {
                        setSearchTerm('');
                        setSelectedPatient('');
                    }}>
                        Xóa bộ lọc
                    </Button>
                </div>

                {/* Medical Records List */}
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="medical-record-card animate-pulse p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="space-y-2 flex-1">
                                        <div className="skeleton-text w-1/3"></div>
                                        <div className="skeleton-text w-1/2"></div>
                                    </div>
                                    <div className="skeleton-text w-20"></div>
                                </div>
                                <div className="skeleton-text w-full mb-2"></div>
                                <div className="skeleton-text w-2/3"></div>
                            </div>
                        ))}
                    </div>
                ) : records.length === 0 ? (
                    <div className="text-center py-12">
                        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            {user?.role === 'doctor' ? 'Chưa có hồ sơ bệnh án nào' : 'Chưa có hồ sơ bệnh án nào'}
                        </h3>
                        <p className="text-gray-600 mb-4">
                            {user?.role === 'doctor'
                                ? 'Bạn chưa tạo hồ sơ bệnh án nào cho bệnh nhân của mình'
                                : 'Tạo hồ sơ bệnh án đầu tiên để bắt đầu quản lý'
                            }
                        </p>
                        <Button onClick={handleCreate}>
                            <Plus className="w-4 h-4 mr-2" />
                            Thêm Hồ sơ đầu tiên
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {records.map((record: any) => (
                            <div key={record.id} className="medical-record-card p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-semibold text-lg text-gray-900 mb-2">
                                            {record.Patient.fullName}
                                        </h3>
                                        <div className="flex items-center text-sm text-gray-600 mb-1">
                                            <Stethoscope className="w-4 h-4 mr-2" />
                                            {record.Doctor.fullName}
                                        </div>
                                        <div className="flex items-center text-sm text-gray-600">
                                            <Calendar className="w-4 h-4 mr-2" />
                                            {formatDate(record.Appointment?.appointmentDate)}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="badge badge-primary">Hồ sơ</span>
                                        {record.followUpDate && (
                                            <div className="text-sm text-gray-500 mt-2">
                                                Tái khám: {formatDate(record.followUpDate)}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <h4 className="font-medium text-gray-900 mb-2">Chẩn đoán:</h4>
                                    <p className="text-gray-700">{record.diagnosis}</p>
                                </div>

                                {record.symptoms && (
                                    <div className="mb-4">
                                        <h4 className="font-medium text-gray-900 mb-2">Triệu chứng:</h4>
                                        <p className="text-gray-700">{record.symptoms}</p>
                                    </div>
                                )}

                                {record.prescription && (
                                    <div className="mb-4">
                                        <h4 className="font-medium text-gray-900 mb-2">Đơn thuốc:</h4>
                                        <p className="text-gray-700">{record.prescription}</p>
                                    </div>
                                )}

                                <div className="flex justify-between items-center">
                                    <div className="flex space-x-2">
                                        {record.bloodPressure && (
                                            <span className="diagnosis-tag">HA: {record.bloodPressure}</span>
                                        )}
                                        {record.temperature && (
                                            <span className="diagnosis-tag">Nhiệt độ: {record.temperature}°C</span>
                                        )}
                                        {record.height && record.weight && (
                                            <span className="diagnosis-tag">
                                                Cân nặng: {record.weight}kg • Chiều cao: {record.height}cm
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex space-x-2">
                                        <Button variant="outline" size="sm">
                                            Xem chi tiết
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEdit(record)}
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDelete(record.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Medical Record Form Modal */}
            <MedicalRecordForm
                record={editingRecord}
                isOpen={isFormOpen}
                onClose={() => {
                    setIsFormOpen(false);
                    setEditingRecord(null);
                }}
                onSuccess={() => {
                    setIsFormOpen(false);
                    setEditingRecord(null);
                    queryClient.invalidateQueries({ queryKey: ['medical-records'] });
                }}
                patients={patients}
                doctors={doctors}
                currentUser={user}
            />
        </div>
    );
}