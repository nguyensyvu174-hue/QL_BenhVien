'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { medicalRecordsAPI, appointmentsAPI } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { MedicalRecord, Patient, Doctor, Appointment } from '@/types';

interface MedicalRecordFormProps {
    record?: MedicalRecord | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    patients?: Patient[];
    doctors?: Doctor[];
    currentUser?: any;
}

export default function MedicalRecordForm({
    record,
    isOpen,
    onClose,
    onSuccess,
    patients = [],
    currentUser
}: MedicalRecordFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState('');

    // Lấy danh sách lịch hẹn của bệnh nhân với bác sĩ hiện tại
    const { data: appointmentsData } = useQuery({
        queryKey: ['appointments', selectedPatient, currentUser],
        queryFn: () => {
            const params: any = {
                patientId: selectedPatient,
                // KHÔNG truyền status ở đây vì backend có thể không hỗ trợ filter multiple status
            };

            // Nếu là doctor, chỉ lấy lịch hẹn của chính mình
            if (currentUser?.role === 'doctor' && currentUser?.profileId) {
                params.doctorId = currentUser.profileId;
            }

            return appointmentsAPI.getAll(params);
        },
        enabled: !!selectedPatient,
    });

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { errors },
    } = useForm<Partial<MedicalRecord>>({
        defaultValues: record || {},
    });

    useEffect(() => {
        if (patients.length === 1) {
            setSelectedPatient(patients[0].id);
            setValue('patientId', patients[0].id);
        }
        if (record) {
            reset(record);
            setSelectedPatient(record.patientId);
        } else {
            reset({});
            // Nếu là doctor, tự động gán doctorId
            if (currentUser?.role === 'doctor' && currentUser?.profileId) {
                setValue('doctorId', currentUser.profileId);
            }
        }
    }, [record, reset, patients, currentUser, setValue]);

    const handleFormSubmit = async (data: Partial<MedicalRecord>) => {
        data.appointmentId = Number(data.appointmentId);

        setIsLoading(true);
        try {
            if (record) {
                await medicalRecordsAPI.update(record.id, data);
                toast.success('Cập nhật hồ sơ bệnh án thành công');
            } else {
                await medicalRecordsAPI.create(data);

                // Cập nhật trạng thái lịch hẹn nếu có
                const selectedAppointment = filteredAppointments.find(
                    (apt: any) => apt.id === Number(data.appointmentId)
                );

                if (selectedAppointment) {
                    const formatAppointmentTime = (time: string) => {
                        if (!time) return '';
                        return time.length === 8 ? time.slice(0, 5) : time;
                    };

                    const appointmentUpdateData = {
                        paymentStatus: 'paid' as const,
                        status: 'completed' as const,
                        doctorId: Number(data.doctorId) || selectedAppointment.doctorId,
                        departmentId: selectedAppointment.departmentId,
                        patientId: Number(data.patientId),
                        appointmentDate: selectedAppointment.appointmentDate,
                        appointmentTime: formatAppointmentTime(selectedAppointment.appointmentTime),
                    };

                    await appointmentsAPI.update(selectedAppointment.id, appointmentUpdateData);
                    toast.success('Cập nhật trạng thái lịch hẹn thành công');
                }

                toast.success('Tạo hồ sơ bệnh án thành công');
            }
            onSuccess();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Lỗi khi lưu hồ sơ bệnh án');
        } finally {
            setIsLoading(false);
        }
    };

    // SỬA: Lọc appointments chỉ lấy những cái có status 'scheduled' hoặc 'confirmed'
    const allAppointments = appointmentsData?.data?.appointments || appointmentsData?.appointments || [];

    const filteredAppointments = allAppointments.filter((apt: Appointment) =>
        apt.status === 'scheduled' || apt.status === 'confirmed'
    );

    // Lấy danh sách bác sĩ duy nhất từ các lịch hẹn đã lọc
    const uniqueDoctors = filteredAppointments
        .filter((apt: any) => apt.Doctor) // Chỉ lấy những appointment có Doctor
        .reduce((acc: any[], apt: any) => {
            const existingDoctor = acc.find(d => d.id === apt.Doctor.id);
            if (!existingDoctor) {
                acc.push(apt.Doctor);
            }
            return acc;
        }, []);



    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={record ? 'Chỉnh sửa hồ sơ bệnh án' : 'Thêm hồ sơ bệnh án mới'}
            size="xl"
        >
            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">

                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="form-label">Bệnh nhân *</label>
                        <Select
                            options={patients.map(patient => ({
                                value: patient.id,
                                label: patient.fullName
                            }))}
                            {...register('patientId', { required: 'Bệnh nhân là bắt buộc' })}
                            onChange={(e) => setSelectedPatient(e.target.value)}
                        />
                        {errors.patientId && (
                            <p className="form-error">{errors.patientId.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="form-label">Bác sĩ *</label>
                        <Select
                            options={[
                                { value: '', label: 'Chọn bác sĩ' },
                                ...uniqueDoctors.map((doctor: any) => ({
                                    value: doctor.id,
                                    label: `${doctor.fullName} - ${doctor.specialization}`
                                }))
                            ]}
                            {...register('doctorId', { required: 'Bác sĩ là bắt buộc' })}
                        />
                        {errors.doctorId && (
                            <p className="form-error">{errors.doctorId.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="form-label">Lịch hẹn liên quan</label>
                        <Select
                            options={[
                                { value: '', label: 'Chọn lịch hẹn (tùy chọn)' },
                                ...filteredAppointments.map((apt: Appointment) => ({
                                    value: apt.id,
                                    label: `${apt.appointmentDate} ${apt.appointmentTime} - ${apt.status}`
                                }))
                            ]}
                            {...register('appointmentId')}
                        />

                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="form-label">Chẩn đoán *</label>
                        <Textarea
                            {...register('diagnosis', { required: 'Chẩn đoán là bắt buộc' })}
                            rows={2}
                            placeholder="Nhập chẩn đoán..."
                        />
                        {errors.diagnosis && (
                            <p className="form-error">{errors.diagnosis.message}</p>
                        )}
                    </div>
                    <div>
                        <label className="form-label">Triệu chứng</label>
                        <Textarea
                            {...register('symptoms')}
                            rows={2}
                            placeholder="Mô tả triệu chứng..."
                        />
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-4">
                    <div>
                        <label className="form-label">Huyết áp</label>
                        <Input
                            {...register('bloodPressure')}
                            placeholder="VD: 120/80"
                        />
                    </div>
                    <div>
                        <label className="form-label">Nhiệt độ (°C)</label>
                        <Input
                            type="number"
                            step="0.1"
                            {...register('temperature')}
                            placeholder="VD: 36.5"
                        />
                    </div>
                    <div>
                        <label className="form-label">Cân nặng (kg)</label>
                        <Input
                            type="number"
                            step="0.1"
                            {...register('weight')}
                            placeholder="VD: 65.5"
                        />
                    </div>
                    <div>
                        <label className="form-label">Chiều cao (cm)</label>
                        <Input
                            type="number"
                            {...register('height')}
                            placeholder="VD: 170"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="form-label">Đơn thuốc</label>
                        <Textarea
                            {...register('prescription')}
                            rows={2}
                            placeholder="Kê đơn thuốc..."
                        />
                    </div>

                    <div>
                        <label className="form-label">Xét nghiệm</label>
                        <Textarea
                            {...register('tests')}
                            rows={2}
                            placeholder="Các xét nghiệm thực hiện..."
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="form-label">Kết quả xét nghiệm</label>
                        <Textarea
                            {...register('testResults')}
                            rows={2}
                            placeholder="Kết quả xét nghiệm..."
                        />
                    </div>

                    <div>
                        <label className="form-label">Ghi chú</label>
                        <Textarea
                            {...register('notes')}
                            rows={2}
                            placeholder="Ghi chú thêm..."
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="form-label">Ngày tái khám</label>
                        <Input
                            type="date"
                            {...register('followUpDate')}
                        />
                    </div>

                    <div className="flex justify-end space-x-3 pt-6">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Hủy
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? 'Đang lưu...' : record ? 'Cập nhật' : 'Thêm mới'}
                        </Button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}